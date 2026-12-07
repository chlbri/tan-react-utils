import { FileRoutesByPath, Link, createFileRoute } from '@tanstack/react-router';

/**
 * String keys of the generated interface {@linkcode FileRoutesByPath} route map.
 *
 * The `infer K extends string` constraint discards every non-string key.
 */
export type TT = keyof FileRoutesByPath extends infer K extends string ? K : never;

/**
 * Public about route.
 */
export const Route = createFileRoute('/about')({
  component: () => {
    return (
      <>
        <h1>About</h1>
        <p>
          This page is public. It does not use the guard, so it stays accessible
          without a session.
        </p>
        <p className='mt-4 inline-flex rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-300'>
          Tailwind CSS v4 is enabled
        </p>

        <section>
          <h2>How the guard works</h2>
          <ol>
            <li>
              The protected layout calls <code>createGuardian('/connexion')</code>.
            </li>
            <li>
              The guard decrypts the code stored in <code>sessionStorage</code> and
              verifies it on the server against <code>BEMEDEV_CODE_ENV</code>.
            </li>
            <li>
              Missing or invalid codes redirect to{' '}
              <code>/connexion?redirect=&lt;current-url&gt;</code>.
            </li>
          </ol>
          <p>
            Continue to <Link to='/connexion'>Connexion</Link> to try it.
          </p>
        </section>
      </>
    );
  },
});
