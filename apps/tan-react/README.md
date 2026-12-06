# @bemedev/tan-react

A multi-page [TanStack Start](https://tanstack.com/start) application demonstrating
[`@bemedev/react-guardian`](../react-guardian), plus demos for:

- [`@tanstack/react-pacer`](https://tanstack.com/pacer) — debounced values.
- [`@bemedev/app`](https://github.com/chlbri/app) — a typed state machine driving a
  counter.

## Getting started

```sh
pnpm install
pnpm -C apps/tan-react dev
```

The dev server listens on [http://localhost:3000](http://localhost:3000).

## Access code

The access code lives in `.env`:

```bash
BEMEDEV_CODE_ENV=beme.dev
```

The protected layout creates a guardian with `createGuardian('/connexion')` and calls
its `guard` method. The guard decrypts the AES-GCM code stored in `sessionStorage`
and verifies it on the server against `BEMEDEV_CODE_ENV`.

## Pages

| Page         | Access    | Guard                                  |
| ------------ | --------- | -------------------------------------- |
| `/`          | Public    | —                                      |
| `/about`     | Public    | —                                      |
| `/connexion` | Public    | Password form and seamless `code` flow |
| `/dashboard` | Protected | Inherited from the `_protected` layout |
| `/profile`   | Protected | Inherited from the `_protected` layout |
| `/settings`  | Protected | Inherited from the `_protected` layout |

## Connecting

- **With password** — enter `beme.dev` on `/connexion`.
- **Seamless** — open `/connexion?code=beme.dev&redirect=/dashboard`; the code query
  parameter is verified and the visitor is sent to the requested page.
- **Disconnect** — use the button in the navigation bar; it clears the session and
  returns to `/connexion`.

## Scripts

| Script    | Description                                     |
| --------- | ----------------------------------------------- |
| `dev`     | Start the Vite dev server.                      |
| `build`   | Build for production and type check.            |
| `preview` | Preview the production build.                   |
| `start`   | Run the Nitro server output (`.output/server`). |

## Structure

```text
src/
├── components/     # Session badge, session code, client guard, demos
├── machines/       # @bemedev/app state machine
├── routes/
│   ├── _protected.tsx          # Shared guarded layout
│   ├── _protected/             # Dashboard, profile and settings
│   ├── __root.tsx              # Navigation and session badge
│   ├── about.tsx
│   ├── connexion.tsx
│   └── index.tsx
├── router.tsx      # Router factory
├── routeTree.gen.ts
└── styles.css
```
