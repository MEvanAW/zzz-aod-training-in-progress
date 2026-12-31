globalThis.ACCOUNT_KEY = 'account'
globalThis.host = location.origin

globalThis.getAccount = function () {
    return localStorage.getItem(ACCOUNT_KEY) || undefined
}

// Returns a copy of data with the logged-in account attached, if there is one.
globalThis.withAccount = function (data) {
    const account = getAccount()
    return account ? Object.assign({}, data, { account: account }) : data
}
