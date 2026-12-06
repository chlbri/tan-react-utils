import { Link, createFileRoute } from '@tanstack/react-router';

import { DebouncedSearch } from '../../components/DebouncedSearch';
import { MachineCounter } from '../../components/MachineCounter';

/**
 * Protected home route.
 */
export const Route = createFileRoute('/_protected/')({ component: Home });

/**
 * Home page listing the demo pages and components.
 *
 * @returns The home page.
 */
function Home() {
  return (
    <>
      <h1>TanStack Start + React Guardian</h1>
      <p>
        A multi-page demo for <code>@bemedev/react-guardian</code>. Public pages are
        open; protected pages call <code>createGuardian('/connexion')</code> and use
        its <code>guard</code> method in their layout <code>beforeLoad</code>.
      </p>

      <section>
        <h2>Pages</h2>
        <ul className='link-list'>
          <li>
            <Link className='hover:text-cyan-500 hover:underline' to='/about'>
              About (public)
            </Link>
          </li>
          <li>
            <Link className='hover:text-cyan-500 hover:underline' to='/dashboard'>
              Dashboard (protected)
            </Link>
          </li>
          <li>
            <Link className='hover:text-cyan-500 hover:underline' to='/profile'>
              Profile (protected)
            </Link>
          </li>
          <li>
            <Link className='hover:text-cyan-500 hover:underline' to='/settings'>
              Settings (protected)
            </Link>
          </li>
          <li>
            <Link className='hover:text-cyan-500 hover:underline' to='/connexion'>
              Connexion (public)
            </Link>
          </li>
        </ul>
      </section>

      <MachineCounter />
      <DebouncedSearch />
    </>
  );
}
