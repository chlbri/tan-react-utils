import { Link, createFileRoute } from '@tanstack/react-router';

import { SessionCode } from '../../components/SessionCode';

/**
 * Protected settings route.
 */
export const Route = createFileRoute('/_protected/settings')({
  component: Settings,
});

/**
 * Settings page listing the guard configuration.
 *
 * @returns The settings page.
 */
function Settings() {
  return (
    <>
      <h1>Settings</h1>
      <p>
        This page is protected too. The guard is declared once on the{' '}
        <code>_protected</code> layout, so every child route inherits it.
      </p>
      <SessionCode />

      <section>
        <h2>Guard configuration</h2>
        <ul className='link-list'>
          <li>
            Env variable: <code>BEMEDEV_CODE_ENV</code>
          </li>
          <li>
            Storage: encrypted <code>sessionStorage</code>
          </li>
          <li>
            Server verification: <code>createServerFn</code>
          </li>
        </ul>
        <p>
          Back to <Link to='/dashboard'>Dashboard</Link>.
        </p>
      </section>
    </>
  );
}
