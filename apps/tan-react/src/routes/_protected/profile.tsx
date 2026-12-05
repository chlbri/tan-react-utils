import { Link, createFileRoute } from '@tanstack/react-router';

import { SessionCode } from '../../components/SessionCode';

/**
 * Protected profile route.
 */
export const Route = createFileRoute('/_protected/profile')({ component: Profile });

/**
 * Profile page showing the protected profile details.
 *
 * @returns The profile page.
 */
function Profile() {
  return (
    <>
      <h1>Profile</h1>
      <p>Another protected page, guarded by the shared layout.</p>
      <SessionCode />

      <section>
        <h2>Profile details</h2>
        <dl className='details'>
          <dt>Name</dt>
          <dd>Bemedev client</dd>
          <dt>Plan</dt>
          <dd>Guardian demo</dd>
          <dt>Access</dt>
          <dd>Session-based</dd>
        </dl>
        <p>
          Back to <Link to='/dashboard'>Dashboard</Link>.
        </p>
      </section>
    </>
  );
}
