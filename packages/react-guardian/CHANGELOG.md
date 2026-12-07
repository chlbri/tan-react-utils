## CHANGELOG

<details>
<summary>

## **[0.3.1] - 07/12/2026** => _14:51_

</summary>

- ✨ Accept several access codes: every `BEMEDEV_CODE_ENV*` variable is read and a
  code is valid when it matches any configured value
- ✨ Add `readEnvs(prefix, sources?)` to `./env`, returning every non-empty variable
  sharing a prefix and de-duplicating equal values
- 🩹 Make the environment sources configurable, reading `process.env` first and
  `import.meta.env` second
- 🛡️ Wrap the server verification in `createServerOnlyFn`
- 📦 Keep the TanStack Start/Router types external in the bundled declarations,
  removing the inlined type graph from `verify.d.ts`
- 📝 Complete the JSDoc of the public API and the example app
- 🧪 Cover the environment reader, `useAllowed`, `useCode`, `useConnected` and
  `verify` with tests

</details>

<br/>

<details>
<summary>

## **[0.2.0] - 06/12/2026** => _01:37_

</summary>

- ⚠️ Replace the `reactGuardian`, `connect`, `disconnect` and session helper exports
  with the `createGuardian` factory
- ✨ Add a `document.cookie` storage backend with support for every cookie attribute
- ✨ Add custom `encrypt` / `decrypt` codecs, with AES-GCM as the default
  implementation
- ✨ Add the `useConnected`, `useCode` and `useAllowed` React hooks
- ✨ Resolve relative targets with the `from` / `to` path options and the `Paths`
  type generated from the registered TanStack Router
- 🔌 Publish a type-only `./types` subpath and drop the `./connect`, `./disconnect`
  and `./index` subpaths
- 📦 Declare `react` as a peer dependency
- 📦 Add the `valibot` dependency
- 📝 Complete the JSDoc of the public API and rewrite the README
- 🧪 Split the tests and cover the cookie backend, the codecs and the React hooks
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.1] - 04/12/2026** => _21:30_

</summary>

- ⚠️ Remove the `connectWithPassword` and `connectSeamless` named exports in favor of
  the expanded `connect`
- ✨ Expand `connect` with `connect.withPassword` and `connect.seamless`
- 📦 Publish every module as its own subpath export (`./browser`, `./connect`,
  `./constants`, `./crypto`, `./disconnect`, `./env`, `./guardian`, `./session`,
  `./verify`)
- 🏷️ Add an explicit `VerifyCode` type so `verify` keeps a small declaration file
- 📝 Document the library and the example app with complete JSDoc
- 🧪 Split the guardian tests and add tests for the example app
- <u>Test coverage **_100%_**</u>

</details>

<br/>
<br/>

<details>
<summary>

## **[0.1.0] - 04/12/2026** => _19:20_

</summary>

- ✨ First published version of `@bemedev/react-guardian`
- 🔐 The access code is kept in `sessionStorage` and encrypted with AES-GCM (Web
  Crypto)
- 🖥️ The code is verified server-side by a TanStack Start server function through
  `BEMEDEV_CODE_ENV` (`.env`)
- 🛡️ `reactGuardian(to)` redirects disconnected visitors to the connexion page while
  keeping the requested URL in the `redirect` parameter
- 🔑 `connect`, `connect.withPassword` and `connect.seamless` handle password and
  passwordless (redirect) connections
- 🚪 `disconnect` clears the session and optionally navigates to a page
- 🧰 Session helpers `getCode`, `isConnected`, `setCode` and `clearCode`
- 📦 Every module is published as its own subpath export (`./browser`, `./connect`,
  `./constants`, `./crypto`, `./disconnect`, `./env`, `./guardian`, `./session`,
  `./verify`)
- 🌐 Website open when `BEMEDEV_CODE_ENV` is not configured
- ♻️ Replace the sample `packages/core` package with `packages/react-guardian`
- 📝 Add the library README and CHANGELOG
- 🧪 Tests for the guard, connection, disconnection and encryption
- <u>Test coverage **_100%_**</u>

</details>

<br/>
<br/>

### Version [0.0.1] --> _date & hour_

- ✨ Première version de la bibliothèque
- 🔐 Le code d'accès est stocké dans `sessionStorage`
- 🔒 Le code de session est chiffré avec AES-GCM (Web Crypto)
- 🖥️ Le code est vérifié côté serveur via `BEMEDEV_CODE_ENV` (`.env`)
- 🔑 `connectWithPassword` pour une connexion avec mot de passe
- ↩️ `connectSeamless` pour une connexion sans mot de passe par redirection
- 🚪 `disconnect` pour effacer la session
- 🛡️ `reactGuardian` redirige les visiteurs non connectés vers la page de connexion
- 🌐 Site ouvert quand `BEMEDEV_CODE_ENV` n'est pas configuré

<br/>

## Auteur

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)

[<svg width="98" height="96" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="#24292f"/></svg>](https://github.com/chlbri?tab=repositories)

<br/>

## Liens

- [Documentation](https://github.com/chlbri/react-guardian)
