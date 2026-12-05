import { reactGuardian } from '@bemedev/react-guardian';
import { isRedirect } from '@tanstack/react-router';
import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';

/**
 * Props accepted by {@linkcode ClientGuard}.
 */
type ClientGuardProps = {
  /** Connexion page opened when the session is invalid. */
  to: string;

  /** Protected content rendered after the session is verified. */
  children: ReactNode;
};

/**
 * Re-runs the guard after hydration so protected content is not rendered on a direct
 * page load. `beforeLoad` still handles client-side navigation.
 *
 * @param props - Component props.
 * @param props.to - Connexion page opened when the session is invalid.
 * @param props.children - Content rendered once the session is verified.
 *
 * @returns The protected children, or a loading hint while the session is checked.
 *
 * @see {@linkcode reactGuardian}
 */
export const ClientGuard: FC<ClientGuardProps> = ({ to, children }) => {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    reactGuardian(to)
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
  }, [to]);

  if (!allowed) return <p className='hint'>Checking your session…</p>;

  return <>{children}</>;
};
