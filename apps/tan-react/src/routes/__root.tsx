import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router';
/// <reference types="vite/client" />

import { SessionBadge } from '../components/SessionBadge';

import appCss from '../styles.css?url';

/** Links displayed in the main navigation. */
const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
] as const;

/**
 * Root route rendering the document shell, navigation and session badge.
 */
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'TanStack Start · React Guardian' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),

  shellComponent: ({ children }) => (
    <html lang='en'>
      <head>
        <HeadContent />
      </head>
      <body className='bg-gray-800'>
        <header className='site-header'>
          <nav className='nav'>
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                activeProps={{ className: 'text-cyan-500 underline' }}
              >
                {link.label}
              </Link>
            ))}
            <Link to='/connexion' activeProps={{ className: 'active' }}>
              Connexion
            </Link>
            <SessionBadge />
          </nav>
        </header>
        <main className='mx-auto max-w-2xl px-6 py-12'>{children}</main>
        <Scripts />
      </body>
    </html>
  ),
});
