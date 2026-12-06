import { Outlet, createFileRoute } from '@tanstack/react-router';

import { ClientGuard } from '../../components/ClientGuard';
import { guard } from '../../services/guardian';

/**
 * Protected layout guarding every child route with the shared guardian.
 *
 * The guard runs in `beforeLoad` for client-side navigation and again in
 * {@linkcode ClientGuard} after hydration.
 */
export const Route = createFileRoute('/_protected')({
  beforeLoad: () => guard(),
  component: () => (
    <ClientGuard>
      <Outlet />
    </ClientGuard>
  ),
});
