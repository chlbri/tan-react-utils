# @bemedev/react-guardian

Headless access gate for [TanStack Start](https://tanstack.com/start) React
applications. Client websites are protected by an access code encrypted with AES-GCM
and verified on the server against one or more `BEMEDEV_CODE_ENV*` environment
variables. The encrypted code can be stored in `sessionStorage` or in a cookie.

The package exposes a single runtime export, `createGuardian`, which returns a
guardian whose methods are bound arrow functions. The methods can therefore be
destructured and called without their object:

```ts
import { createGuardian } from '@bemedev/react-guardian';

const { guard, connect, connectWithPassword, connectSeamless, disconnect } =
  createGuardian('/connexion');
```

<br/>

## Installation

```bash
pnpm add @bemedev/react-guardian
```

<br/>

## Configuration

Add one or more expected access codes to `.env`. They stay on the server, and every
variable whose name starts with `BEMEDEV_CODE_ENV` is accepted:

```bash
BEMEDEV_CODE_ENV=my-secret-code
BEMEDEV_CODE_ENV_PREVIEW=preview-code
```

A visitor is accepted when the submitted code matches any configured value. When no
`BEMEDEV_CODE_ENV*` variable exists, or when every value is empty, the website is
considered open and every visitor is accepted.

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

## Create a guardian

```ts
createGuardian(redirectTo, options?)
```

- `redirectTo` — connexion page opened by the guard when the visitor is not
  connected.
- `options` — merged cookie attributes and custom `encrypt`/`decrypt` codecs. The
  cookie backend is selected as soon as at least one cookie attribute is defined;
  otherwise the code is stored in `sessionStorage`.

### Session storage

```ts
const { guard } = createGuardian('/connexion');
```

The encrypted code is stored in `sessionStorage`.

### Cookie storage

```ts
const { guard } = createGuardian('/connexion', {
  maxAge: 60 * 60 * 24 * 7, // 7 days, in seconds
  path: '/',
  secure: true,
  sameSite: 'lax',
});
```

The options object supports every `document.cookie` attribute:

| Option        | Type                          | Description                                      |
| ------------- | ----------------------------- | ------------------------------------------------ |
| `expires`     | `Date`                        | Expiration date.                                 |
| `maxAge`      | `number`                      | Lifetime in seconds.                             |
| `domain`      | `string`                      | Cookie domain.                                   |
| `path`        | `string`                      | Cookie path. Defaults to `/`.                    |
| `secure`      | `boolean`                     | Send the cookie over HTTPS only.                 |
| `httpOnly`    | `boolean`                     | Prevent client-side JavaScript access.           |
| `sameSite`    | `'strict' \| 'lax' \| 'none'` | Same-site policy.                                |
| `priority`    | `'low' \| 'medium' \| 'high'` | Priority hint.                                   |
| `partitioned` | `boolean`                     | Partitioned (CHIPS) cookie.                      |
| `encode`      | `(value: string) => string`   | Value encoder. Defaults to `encodeURIComponent`. |
| `decode`      | `(value: string) => string`   | Value decoder. Defaults to `decodeURIComponent`. |

### Custom encryption

Pass custom `encrypt` and `decrypt` implementations in the options object. They must
be provided together and receive and return strings, synchronously or asynchronously:

```ts
const { guard } = createGuardian('/connexion', {
  encrypt: code => myEncrypt(code),
  decrypt: value => myDecrypt(value),
});
```

Custom codecs alone keep the `sessionStorage` backend. Add at least one cookie
attribute to use the cookie backend with custom codecs:

```ts
const { guard } = createGuardian('/connexion', {
  maxAge: 60 * 60 * 24 * 7,
  encrypt: code => myEncrypt(code),
  decrypt: value => myDecrypt(value),
});
```

<br/>

## Guard a route

```tsx
import { createGuardian } from '@bemedev/react-guardian';
import { createFileRoute } from '@tanstack/react-router';

const { guard } = createGuardian('/connexion');

export const Route = createFileRoute('/')({ beforeLoad: () => guard() });
```

When the stored code is missing or invalid, the guard clears the store and redirects
to `/connexion?redirect=<current-url>`. When it is valid, the requested page renders.

The guard also accepts an explicit connexion page:

```ts
await guard('/login');
```

Relative pages are resolved against a route with
[`resolvePath`](https://tanstack.com/router/latest/docs/framework/react/api/router/resolvePathFunction):

```ts
await guard({ from: '/dashboard/settings', to: '../login' });
// Redirects to /dashboard/login
```

`sessionStorage` and `document.cookie` only exist in the browser, so the guard
returns early during server rendering. Protect server data with your own server
checks as well.

<br/>

## Connect with a password

```tsx
const { connectWithPassword } = createGuardian('/connexion');

async function onSubmit(password: string) {
  const connected = await connectWithPassword(password, { to: '/' });

  if (!connected) {
    // Show an error message.
  }
}
```

The password is verified on the server, stored with the configured backend, and the
visitor is sent to `to`. You can also read the page to open from the `redirect` query
parameter by omitting `to`. When `from` is provided, a relative `to` is resolved
against it.

<br/>

## Connect without a password (seamless redirect)

When the connexion page sends the visitor back with a `code` query parameter, connect
seamlessly:

```ts
const { connectSeamless } = createGuardian('/connexion');

await connectSeamless();
// Reads /?code=<code>&redirect=<page>, verifies the code on the server,
// stores it, and opens <page>.
```

`connect(password?, options?)` combines both variants: pass a password to verify it,
or omit it to read the `code` query parameter.

<br/>

## Disconnect

```ts
const { disconnect } = createGuardian('/connexion');

disconnect({ to: '/connexion' });
```

This clears the stored code and optionally opens a page. As for the other methods, a
relative `to` is resolved against `from` when it is provided.

<br/>

## API

The guardian exposes the following bound methods:

| Method                                    | Description                                                     |
| ----------------------------------------- | --------------------------------------------------------------- |
| `guard(to?)`                              | Verifies the stored code, redirects when it is missing/invalid. |
| `connect(password?, options?)`            | Connects with a password or from the `code` query parameter.    |
| `connectWithPassword(password, options?)` | Password variant of `connect`.                                  |
| `connectSeamless(options?)`               | Seamless variant of `connect`.                                  |
| `disconnect(options?)`                    | Clears the code and optionally navigates.                       |
| `getCode()`                               | Decrypted code, or `null`.                                      |
| `setCode(code)`                           | Encrypts and stores a code.                                     |
| `isConnected()`                           | Whether a code is stored.                                       |
| `clearCode()`                             | Removes the stored code.                                        |
| `useConnected()`                          | React hook returning whether a code is stored.                  |
| `useCode()`                               | React hook returning the decrypted code, or `null`.             |
| `useAllowed()`                            | React hook guarding the current route.                          |

Options:

- `guard` accepts `to`, or `{ to, from? }`.
- `connect` / `connectWithPassword` / `connectSeamless` accept
  `{ to?, from?, navigate? }`.
- `disconnect` accepts `{ to?, from?, navigate? }`.
- `navigate` defaults to `window.location.replace`.
- A relative `to` is resolved against `from` with TanStack Router's `resolvePath`.

### React hooks

The guardian exposes three hooks for client components:

```tsx
const { useConnected, useCode, useAllowed } = createGuardian('/connexion');

function Status() {
  const connected = useConnected();
  const code = useCode();

  return <span>{connected ? code : 'disconnected'}</span>;
}
```

`useAllowed` runs `guard()` on mount and replaces the current location with the
connexion page when the visitor is not connected.

### Types

The package exports its configuration and helper types:

- `CookieOptions`, `CryptoOptions` and `Codec` describe the storage and encryption
  configuration.
- `Guardian`, `GuardianOptions` and `GuardianStorage` describe the factory result and
  its configuration.
- `ConnectOptions`, `DisconnectOptions`, `PathOptions`, `GuardOptions` and
  `GuardFunction` describe the method arguments.
- `Paths` is the union of absolute routes registered in the consumer application.

```ts
import type { Guardian, Paths } from '@bemedev/react-guardian';
import type { CookieOptions } from '@bemedev/react-guardian/browser';
import type { Codec } from '@bemedev/react-guardian/crypto';
```

<br/>

## Subpath exports

Every module is also published as its own entry point:

```ts
import { SESSION_KEY } from '@bemedev/react-guardian/constants';
import { encryptCode } from '@bemedev/react-guardian/crypto';
import { readEnv, readEnvs } from '@bemedev/react-guardian/env';
```

The available subpaths are `browser`, `constants`, `crypto`, `env`, `guardian`,
`session`, `types` and `verify`. The `types` subpath only exposes TypeScript
declarations.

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
