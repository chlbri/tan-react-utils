# @bemedev/react-guardian

Headless access gate for [TanStack Start](https://tanstack.com/start) React
applications. Client websites are protected by an access code stored encrypted
(AES-GCM) in `sessionStorage` and verified on the server against the
`BEMEDEV_CODE_ENV` environment variable.

The package provides:

- `reactGuardian(to)` — guard a route and redirect disconnected visitors to the
  connexion page.
- `connect({ password })` — connect with a password.
- `connect()` / `connect.seamless()` — connect without a password from the `code`
  query parameter (seamless redirect).
- `connect.withPassword(password)` — explicit password helper.
- `disconnect()` — clear the session.

<br/>

## Installation

```bash
pnpm add @bemedev/react-guardian
```

<br/>

## Configuration

Add the expected access code to `.env`. It stays on the server:

```bash
BEMEDEV_CODE_ENV=my-secret-code
```

When `BEMEDEV_CODE_ENV` is missing or empty, the website is considered open and every
visitor is accepted.

The server function must be transformed by the TanStack Start Vite plugin. When the
library is consumed from `node_modules`, exclude it from dependency pre-bundling in
development:

```ts
// vite.config.ts
export default defineConfig({
  optimizeDeps: { exclude: ['@bemedev/react-guardian'] },
  plugins: [tanstackStart(), viteReact()],
});
```

<br/>

## Guard a route

```tsx
import { reactGuardian } from '@bemedev/react-guardian';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  beforeLoad: () => reactGuardian('/connexion'),
});
```

When the code stored in `sessionStorage` is missing or invalid, the guard redirects
to `/connexion?redirect=<current-url>`. When it is valid, the requested page renders.

`sessionStorage` only exists in the browser, so the guard returns early during server
rendering. Protect server data with your own server checks as well.

<br/>

## Connect with a password

On the connexion page, verify the password entered by the visitor:

```tsx
import { connect } from '@bemedev/react-guardian';

async function onSubmit(password: string) {
  const connected = await connect.withPassword(password, { redirectTo: '/' });

  if (!connected) {
    // Show an error message.
  }
}
```

The password is verified on the server, stored in `sessionStorage`, and the visitor
is sent to `redirectTo`. You can also read the page to open from the `redirect` query
parameter by omitting `redirectTo`.

<br/>

## Connect without a password (seamless redirect)

When the connexion page sends the visitor back with a `code` query parameter, connect
seamlessly:

```tsx
import { connect } from '@bemedev/react-guardian';

await connect.seamless();
// Reads /?code=<code>&redirect=<page>, verifies the code on the server,
// stores it in sessionStorage, and opens <page>.
```

`connect()` behaves the same way when no `password` is provided:

```ts
await connect({ redirectTo: '/dashboard' });
```

<br/>

## Disconnect

```ts
import { disconnect } from '@bemedev/react-guardian';

disconnect({ redirectTo: '/connexion' });
```

This clears the code from `sessionStorage` and optionally opens a page.

<br/>

## API

### `reactGuardian(to)`

Verifies the session code on the server. Redirects to `to` when the visitor is not
connected. `to` can be an internal route or an absolute URL.

### `connect(options?)`

- `options.password` — Password variant. Verified on the server.
- `options.redirectTo` — Page to open after a successful connection. Defaults to the
  `redirect` query parameter, then `/`.
- `options.navigate` — Navigation implementation. Defaults to
  `window.location.replace`.

Returns `true` when connected, `false` otherwise.

### `connect.withPassword(password, options?)`

Password variant of `connect`.

### `connect.seamless(options?)`

Seamless variant of `connect`. Reads the code from the `code` query parameter.

### `disconnect(options?)`

Clears the session code. `options.redirectTo` optionally opens a page, and
`options.navigate` overrides navigation.

### Session helpers

- `getCode()` — decrypted code from `sessionStorage`, or `null`.
- `isConnected()` — whether a valid code is stored.
- `setCode(code)` — encrypt with AES-GCM and persist the code.
- `clearCode()` — remove the code.

### Subpath exports

Every module is published as its own entry point:

```ts
import { SESSION_KEY } from '@bemedev/react-guardian/constants';
import { encryptCode } from '@bemedev/react-guardian/crypto';
import { readEnv } from '@bemedev/react-guardian/env';
```

The available subpaths are `browser`, `connect`, `constants`, `crypto`, `disconnect`,
`env`, `guardian`, `session` and `verify`.

<br/>

## Licence

MIT

## CHANGE_LOG

Read [CHANGELOG.md](CHANGELOG.md) for more details about the changes.

<br/>

## Auteur

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)

[<svg width="98" height="96" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="#24292f"/></svg>](https://github.com/chlbri?tab=repositories)
