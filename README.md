# Angels of Delusion Training in Progress (Zenless Zone Zero)

A partially working, self-hosted version of the Zenless Zone Zero web event ["Angels of Delusion Training in Progress"](https://hoyo.link/qdXjZtmCc).

The frontend is HoYoverse's compiled event page with small local patches. The backend is a new ASP.NET Core app that imitates the event's API and saves progress in SQLite. The original frontend code and assets belong to HoYoverse.

## Contents

- [Screenshots](#screenshots)
- [How to Run](#how-to-run)
- [How It Works](#how-it-works)
- [Local Patches in wwwroot](#local-patches-in-wwwroot)
- [API Endpoints](#api-endpoints)
- [Progress Rules](#progress-rules)
- [Known Gaps](#known-gaps)
- [Event's JavaScripts Insights](#events-javascripts-insights)

## Screenshots

![Loading screen](Screenshots/loading-screen.png)

![Login dialog over the title screen](Screenshots/login-modal.png)

## How to Run

You need the .NET SDK 8 or later with the ASP.NET Core 8 runtime. Visual Studio with the ASP.NET workload includes both.

**Visual Studio:** open `AodTrainingInProgress.sln` and run it.

**Command line:**

```sh
dotnet dev-certs https --trust   # once per machine
cd AodTrainingInProgress
dotnet run
```

Then open <https://localhost:7276>. `http://localhost:5276` also works, but the browser keeps a separate login for each address.

Log in with any account name and any password. A new name creates a new account.

> **Warning:** There is no real authentication. The server ignores the password and trusts the account name sent by the browser. Do not enter your real HoYoverse credentials, and do not expose this app to the internet.

**Reset progress:** log in with a new account name. To erase everything, stop the app and delete `AodTrainingInProgress/AodTrainingInProgressV1.db`; it is created again on the next start.

## How It Works

1. `Program.cs` serves `wwwroot` as static files and maps the API controllers.
2. `wwwroot/index.html` loads `env.js` first, then the event's bundles. `env.js` points them at the local server.
3. Logging in opens `/login-platform` and stores the account name in `localStorage` under the key `account`.
4. Game requests send that account name, and `IndexController` reads and updates the account's row in the `User_v1` table.

Progress is one JSON document per account, in the `UserActivityInfo` column. `SqliteUserV1Service.CreateUserAsync` defines the starting state.

## Local Patches in wwwroot

Almost everything in `wwwroot` is HoYoverse's build output. Only `env.js` was written for this project. It defines:

| Name | Purpose |
| --- | --- |
| `host` | Address of the current page, used as the base for all local requests |
| `ACCOUNT_KEY` | `localStorage` key that holds the account name |
| `getAccount()` | Returns the logged-in account name, or `undefined` |
| `withAccount(data)` | Returns a copy of `data` with `account` added when logged in |

These vendor files were edited by hand:

| File | Local change |
| --- | --- |
| `index.html` | Loads `env.js` and local copies of the SDK scripts; monitoring data goes to `host` |
| `index_*.js` | API base URL is `host`; requests include the account; region is fixed to global; story XML loads locally; three number images are inlined |
| `vendors_*.js` | Translations, fonts and account requests use `host`; the game role request has an `/account` prefix |
| `dora/biz/event-login/v2/main.js` | Login API and translations use `host`; `/login/info` includes the account |
| `dora/biz/hoyoverse-account-sdk/main.js` | Login page, account API, device fingerprint and logging script use `host` |
| `dora/biz/hoyoverse-h5log/v2.1/main.js` | Logs go to `host` |
| `dora/biz/analysis/v2/main.js` | Analytics uploads go to `host` |
| `login-platform/chunk-vendors.*.js` | Translations and the A/B test request use `host` |
| `login-platform/password-login-web.*.js` | Saves the account name to `localStorage` after login |

To list most of these edits:

```sh
git grep -noE '.{0,60}(\$\{host\}|[:=\[ ]host[],}]|withAccount\(|getAccount\(|ACCOUNT_KEY).{0,60}' -- AodTrainingInProgress/wwwroot
```

When editing a bundle:

- Make small, targeted edits. Several bundles have already been reformatted for readability, so formatting them again only hides real changes.
- Use `host` instead of a fixed address, and `withAccount()` for any request body that needs the account.
- Reload with Ctrl+F5 afterwards. A cached `env.js` next to a newer bundle causes errors such as `withAccount is not defined`.

## API Endpoints

These endpoints read or save progress:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/account/ma-passport/api/webLoginByPassword` | Logs in, creating the account if it is new |
| GET | `/common/badge/v1/login/info` | Tells the page whether the account exists |
| GET | `/index` | Returns all progress for the account |
| POST | `/finish_guide` | Saves the tutorial step |
| POST | `/finish_occurrence` | Completes a story scene |
| POST | `/finish_challenge` | Saves a challenge score |
| POST | `/complete_train_day` | Completes a training day |
| POST | `/sign` | Claims a sign-in reward |

These return a fixed response so that the page keeps working:

| Path | Response |
| --- | --- |
| `/account/ma-passport/token/verifyCookieToken` | Always "not logged in" |
| `/account/ma-passport/api/getSwitchStatus` | All login features enabled |
| `/account/binding/api/getAllRegions` | Four server regions |
| `/account/binding/api/getUserGameRolesByCookieToken` | One level 60 character per region |
| `/common/badge/v1/login/account` | The Asia character |
| `/combo/box/api/config/porte-fe-os/config` | Login settings |
| `/data_abtest_api/config/experiment/list` | No experiments |
| `/device-fp/api/getExtList`, `/device-fp/api/getFp` | Fixed device fingerprint data |
| `/common/h5log/log/batch`, `/h5/upload`, `/monitor_web/collect` | Accepts logs and discards them |

## Progress Rules

These rules are in `IndexController.cs`. The game calls its story scenes "occurrences", and each has a numeric ID.

**New account:** week 1, day 1. Scene 10101 is available and the rest are locked. Sign-in reward 401 is already claimed.

**Training day:** adds one skill point, one level to the chosen ability and one friendship level with the chosen idol, then moves to the next day.

- Reaching day 3 in weeks 1 to 4 unlocks scene 20101, 20201, 20301 or 20401.
- Friendship levels 1, 3 and 6 unlock that idol's three scenes. They are 30101 to 30103 for idol 1 (`airui`), 30201 to 30203 for idol 2 (`qianxia`) and 30301 to 30303 for idol 3 (`nangong`).
- Training on day 5 opens that week's challenge instead of moving to another day.

**Challenge:** every score is added to the total, and the best score is kept. Any challenge, including the tutorial one, unlocks skill 1. Reaching the week's target score unlocks its final scene, and finishing that scene starts the next week:

| Week | Target score | Final scene | Finishing the scene unlocks |
| --- | --- | --- | --- |
| 1 | 5,000 | 10102 | Week 2, scene 10201, skill 2, ability C +1, sign-in reward 402 |
| 2 | 15,000 | 10202 | Week 3, scene 10301, skill 3, ability D +1, sign-in reward 403 |
| 3 | 25,000 | 10302 | Week 4, scene 10401, ultimate skill, sign-in reward 404 |
| 4 | 35,000 | 10402 | Week 5, scene 10501, sign-in reward 405 |

## Known Gaps

- **Week 5 is incomplete.** Nothing unlocks scenes 10502 and 10503. After training on day 5 of week 5, `/finish_challenge` returns an error.
- **Tasks are not tracked.** New accounts start with every task already claimed.
- **Three requests have no endpoint:** `/finish_share_task`, `/receive_task_reward` and `/reset_ability`.
- **43 images are missing** from `wwwroot/images`, for example `idol_bg_1` to `idol_bg_3` and `final_target_bg`. Screens that use them will show gaps.
- **Only password login is implemented.** Registration, password recovery and third-party login are not.
- **Some requests still go to the internet.** The login page loads scripts and fonts from Google, Apple and Facebook, and the page icon and link preview image come from HoYoverse.

## Event's JavaScripts Insights

- The page is built with webpack and split into three chunks: `vendors` (libraries), `styles` and `index` (the event itself). They register on `self.webpackChunke20260130_idol`.
- About a third of `index_*.js` is images stored as base64 text: 353 of them, around 2.7 MB of 8 MB.
- Most services have a pair of addresses, `cn` for mainland China and `sea` for global. This project uses the `sea` side, so patches usually belong there.
- All game API calls are in one webpack module. Search for `"/finish_challenge"` to find it.
- Story scenes are XML files under `upload-static-galgame/`, separate from the code.
- Login runs in a separate app, `login-platform/`, with its own bundles.
