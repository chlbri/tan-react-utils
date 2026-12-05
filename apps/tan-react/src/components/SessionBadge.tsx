import { disconnect, isConnected } from '@bemedev/react-guardian';
import { useEffect, useState } from 'react';

/**
 * Shows the current session state and lets the visitor disconnect.
 *
 * @returns The session badge.
 *
 * @see {@linkcode isConnected}, {@linkcode disconnect}
 */
export function SessionBadge() {
  const [connected, setConnected] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    isConnected().then(value => {
      if (active) setConnected(value);
    });

    return () => {
      active = false;
    };
  }, []);

  const label = connected === null ? '…' : connected ? 'Connected' : 'Disconnected';

  return (
    <span className='session-badge'>
      <span
        className={connected ? 'session-dot connected' : 'session-dot'}
        aria-hidden='true'
      />
      {label}
      {connected ? (
        <button
          type='button'
          className='link-button'
          onClick={() => disconnect({ redirectTo: '/connexion' })}
        >
          Disconnect
        </button>
      ) : null}
    </span>
  );
}
