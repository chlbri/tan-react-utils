import { disconnect, useConnected } from '../services/guardian';

/**
 * Shows the current session state and lets the visitor disconnect.
 *
 * @returns The session badge.
 *
 * @see {@linkcode useConnected}, {@linkcode disconnect}
 */
export function SessionBadge() {
  const connected = useConnected();

  const label = connected === null ? '…' : connected ? 'Connected' : 'Disconnected';

  return (
    <span className='session-badge'>
      <span
        className={connected ? 'session-dot connected' : 'session-dot'}
        aria-hidden='true'
      />
      {label}
      {connected && (
        <button
          type='button'
          className='link-button'
          onClick={() => disconnect({ to: '/connexion' })}
        >
          Disconnect
        </button>
      )}
    </span>
  );
}
