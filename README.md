# Angels of Delusion Training in Progress (Zenless Zone Zero)

A partially working, self-hosted version of the Zenless Zone Zero web event ["Angels of Delusion Training in Progress"](https://hoyo.link/qdXjZtmCc).

The frontend is HoYoverse's compiled event page with small local patches. The backend is a new ASP.NET Core app that imitates the event's API and saves progress in SQLite. The original frontend code and assets belong to HoYoverse.

## Contents

- [Screenshots](#screenshots)
- [How to Run](#how-to-run)
- [How It Works](#how-it-works)
- [Folders in wwwroot](#folders-in-wwwroot)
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

## Folders in wwwroot

| Path | Contents |
| --- | --- |
| `index.html`, `env.js` | Entry page and local settings |
| `event/` | The event's bundles, with its `images/` and `medias/` (audio) |
| `login-platform/` | The login dialog, a separate app |
| `sdk/dora/` | HoYoverse's shared scripts: account, login, analytics, logging and Vue |
| `sdk/apm/` | Performance monitoring script and its settings |
| `content/i18n/` | Translations |
| `content/fonts/` | Event font and its settings |
| `content/story/` | Story scenes |
| `content/sign-pics/` | Sign-in reward pictures, named by reward ID |

These paths do not match the original site. When you copy a missing file from there, put it in the matching folder above. Keep the original names of images, audio, translations and fonts, because the code refers to them by name. For example, `images/bg.2692059e..jpg` belongs in `event/images/`.

<details>
<summary>How to copy missing files</summary>

Find the start of the file's original URL in the table, replace it with the path on the right, and keep the rest. Reorganized paths are relative to `AodTrainingInProgress/wwwroot/`.

| Original Site Path | Reorganized Path |
| ------------------ | ---------------- |
| `https://act.hoyoverse.com/zzz/event/e20260130-idol-ggxnqr/images/` | `event/images/` |
| `https://act.hoyoverse.com/zzz/event/e20260130-idol-ggxnqr/medias/` | `event/medias/` |
| `https://account.hoyoverse.com/login-platform/` | `login-platform/` |
| `https://webstatic.hoyoverse.com/dora/` | `sdk/dora/` |
| `https://webstatic.hoyoverse.com/admin/mi18n/` | `content/i18n/` |
| `https://fastcdn.hoyoverse.com/mi18n/` | `content/i18n/` |
| `https://act-webstatic.hoyoverse.com/font_generate/` | `content/fonts/` |

For example, `https://act.hoyoverse.com/zzz/event/e20260130-idol-ggxnqr/images/icon_lang.b09415c9..png` goes to `event/images/icon_lang.b09415c9..png`.

Translation files may contain full `https://fastcdn.hoyoverse.com/mi18n/` image addresses. After copying such an image, change its address in the translation file to `/content/i18n/...`, or the page will keep loading it from HoYoverse.

These files were also renamed. They are all in the repository already, so you only need this list to trace a file back to its source.

| Original Site Path | Reorganized Path |
| ------------------ | ---------------- |
| **`https://act.hoyoverse.com/zzz/event/e20260130-idol-ggxnqr/`** | **`event/`** |
| `index_655a3edb2dcb4078a846.js` | `index.js` |
| `vendors_eb4c4645c4ece0afc4c5.js` | `vendors.js` |
| `styles_6bff9901765d010e812e.js` | `styles.js` |
| `styles_2c52d8651d02fa5fbd2a.css` | `styles.css` |
| **`https://act.hoyoverse.com/common/event/`** | **`sdk/apm/`** |
| `libs/apm/sdk-sea.js` | `sdk-sea.js` |
| `packages/apm-helper/index.js` | `apm-helper.js` |
| **`https://apmplus.ap-southeast-1.volces.com/`** | **`sdk/apm/`** |
| `settings/get/webpro` | `webpro.json` |
| **`https://act-webstatic.hoyoverse.com/upload-static-galgame/event/nap_cn/novel/006ded47d94006a8b003fabd9f615dd7/`** | **`content/story/`** |
| `resources.xml` | `resources.xml` |
| `chapters/196405dea774918b459891b25b6ca49e.xml` | `main_day_1.xml` |
| `chapters/43243e5051072939c400591700c1b15a.xml` | `main_day_2.xml` |
| `chapters/340acf1ef14f271cdf2bff61c825e07a.xml` | `main_day_3.xml` |
| `chapters/7341ed174a6e6488365d872271fd643d.xml` | `main_day_4.xml` |
| `chapters/ce5e9667d560acbc2d8b6dda92a48dd0.xml` | `main_day_5.xml` |
| `chapters/d3a269694f83523f0b06bf1d35ecbe06.xml` | `role_1_train.xml` |
| `chapters/71c448a4db531ee363cd38d7e64e8671.xml` | `role_2_train.xml` |
| `chapters/5001e3e1268c1c56aa344d25a7fe90a2.xml` | `role_3_train.xml` |
| **`https://fastcdn.hoyoverse.com/static-resource-v2/2026/01/26/`** | **`content/sign-pics/`** |
| `c237408990a207f589718de2a1602051_3721125691735862444.png` | `402.png` |
| `dbac15841a78621e79d66469afb184c1_3096649005840529914.png` | `403.png` |
| `4b54dc58aa016abc4298f7383befab5c_2244646300961124162.png` | `404.png` |
| `7c892efe04d20570836b83963fb46121_2289415296809994291.png` | `405.png` |
| `95f7e4e05adf114a6103620d3230dec1_2639819816073073965.png` | `402-line-art.png` |
| `e7dc1bf4e5278c5d956f23f332c5acd0_1196527524428060292.png` | `403-line-art.png` |
| `9c36bbffb0c0ccd9fb5e834512c47dcd_3992324175312587790.png` | `404-line-art.png` |
| `78bc4d6f15effebccd8ce9011104964a_6681535379290711753.png` | `405-line-art.png` |

Do not overwrite the scripts listed in [Local Patches in wwwroot](#local-patches-in-wwwroot) with fresh copies, because that removes the local changes.

</details>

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
| `index.html` | Loads `env.js` and local copies of the SDK scripts; monitoring data goes to `host`; webpack's public path (`t.p`) is `/event/` |
| `event/index.js` | API base URL is `host`; requests include the account; region is fixed to global; story XML loads locally; three number images are inlined |
| `event/vendors.js` | Translations, fonts and account requests use `host`; the game role request has an `/account` prefix |
| `sdk/dora/biz/event-login/v2/main.js` | Login API and translations use `host`; `/login/info` includes the account; any URL containing `i18n/` is treated as a translation file |
| `sdk/dora/biz/hoyoverse-account-sdk/main.js` | Login page, account API, device fingerprint and logging script use `host` |
| `sdk/dora/biz/hoyoverse-h5log/v2.1/main.js` | Logs go to `host` |
| `sdk/dora/biz/analysis/v2/main.js` | Analytics uploads go to `host` |
| `sdk/apm/sdk-sea.js` | Settings are loaded from `/sdk/apm/webpro.json` |
| `login-platform/index.html` | Loads the SDK scripts from `/sdk/dora/` |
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
- **43 images are missing** from `wwwroot/event/images`, for example `idol_bg_1` to `idol_bg_3` and `final_target_bg`. Screens that use them will show gaps. Many images for the login dialog's themes are missing too.
- **Only password login is implemented.** Registration, password recovery and third-party login are not.
- **Some requests still go to the internet.** The login page loads scripts and fonts from Google, Apple and Facebook, and the page icon, link preview image and some translated title images come from HoYoverse.

## Event's JavaScripts Insights

- The page is built with webpack and split into three chunks: `vendors` (libraries), `styles` and `index` (the event itself). They register on `self.webpackChunke20260130_idol`.
- About a third of `event/index.js` is images stored as base64 text: 353 of them, around 2.7 MB of 8 MB.
- Most services have a pair of addresses, `cn` for mainland China and `sea` for global. This project uses the `sea` side, so patches usually belong there.
- All game API calls are in one webpack module. Search for `"/finish_challenge"` to find it.
- Story scenes are XML files in `content/story/`, separate from the code.
- Login runs in a separate app, `login-platform/`, with its own bundles.
