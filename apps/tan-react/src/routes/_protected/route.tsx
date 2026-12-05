import { reactGuardian } from '@bemedev/react-guardian';
import { Outlet, createFileRoute } from '@tanstack/react-router';

import { ClientGuard } from '../../components/ClientGuard';

/**
 * Protected layout guarding every child route with {@linkcode reactGuardian}.
 *
 * The guard runs in `beforeLoad` for client-side navigation and again in
 * {@linkcode ClientGuard} after hydration.
 */
export const Route = createFileRoute('/_protected')({
  beforeLoad: () => reactGuardian('/connexion'),
  component: () => (
    <ClientGuard to='/connexion'>
      <Outlet />
    </ClientGuard>
  ),
});
