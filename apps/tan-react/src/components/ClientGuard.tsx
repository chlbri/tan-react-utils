import { isRedirect } from '@tanstack/react-router';
import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { guard } from '../services/guardian';

/**
 * Props accepted by {@linkcode ClientGuard}.
 */
type ClientGuardProps = {
  /** Protected content rendered after the session is verified. */
  children: ReactNode;
};

/**
 * Re-runs the guard after hydration so protected content is not rendered on a direct
 * page load. `beforeLoad` still handles client-side navigation.
 *
 * @param props - Component props.
 * @param props.children - Content rendered once the session is verified.
 *
 * @returns The protected children, or a loading hint while the session is checked.
 */
export const ClientGuard: FC<ClientGuardProps> = ({ children }) => {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    guard()
      .then(() => {
        if (active) setAllowed(true);
      })
      .catch(error => {
        if (!active) return;
        if (!isRedirect(error)) throw error;

        const href = error.options.href;
        if (href) window.location.replace(href);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!allowed) return <p className='hint'>Checking your session…</p>;

  return children;
};
