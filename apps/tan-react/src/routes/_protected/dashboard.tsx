import { Link, createFileRoute } from '@tanstack/react-router';

import { SessionCode } from '../../components/SessionCode';

/**
 * Protected dashboard route.
 */
export const Route = createFileRoute('/_protected/dashboard')({
  component: Dashboard,
});

/**
 * Dashboard page displaying the decrypted session code.
 *
 * @returns The dashboard page.
 */
function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
      <p>
        This page is protected by the <code>_protected</code> layout guard.
      </p>
      <SessionCode />

      <section>
        <h2>Protected navigation</h2>
        <ul className='link-list'>
          <li>
            <Link to='/profile'>Profile</Link>
          </li>
          <li>
            <Link to='/settings'>Settings</Link>
          </li>
          <li>
            <Link to='/'>Small machine counter</Link>
          </li>
        </ul>
      </section>
    </>
  );
}
