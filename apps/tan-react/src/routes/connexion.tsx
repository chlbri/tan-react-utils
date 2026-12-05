import { connect } from '@bemedev/react-guardian';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

/**
 * Search parameters accepted by the connexion page.
 */
type ConnexionSearch = {
  /** Seamless access code read from the `code` query parameter. */
  code?: string;

  /** Page opened after a successful connection. */
  redirect?: string;
};

/**
 * Public connexion route supporting password and seamless connections.
 */
export const Route = createFileRoute('/connexion')({
  validateSearch: (search: Record<string, unknown>): ConnexionSearch => ({
    code: typeof search.code === 'string' ? search.code : undefined,
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: Connexion,
});

/**
 * Connexion form and seamless connection handler.
 *
 * @returns The connexion page.
 *
 * @see {@linkcode connect}
 */
function Connexion() {
  const { code, redirect } = Route.useSearch();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!code) return;

    let active = true;

    connect.seamless().then(connected => {
      if (active && !connected) {
        setError('This seamless code is invalid.');
      }
    });

    return () => {
      active = false;
    };
  }, [code]);

  return (
    <>
      <h1>Connexion</h1>
      <p>
        This page is public. Protected pages call{' '}
        <code>reactGuardian('/connexion')</code> and send you here when the session
        is missing or invalid.
      </p>

      {redirect ? (
        <p>
          After connecting you will be redirected to <code>{redirect}</code>.
        </p>
      ) : null}

      {code ? (
        <section>
          <h2>Seamless connection</h2>
          <p>
            A <code>code</code> query parameter was detected. Verifying it on the
            server…
          </p>
          {error ? <p className='error'>{error}</p> : null}
        </section>
      ) : (
        <section>
          <h2>Connect with a password</h2>
          <form
            className='form'
            onSubmit={async event => {
              event.preventDefault();
              setPending(true);
              setError(null);

              const connected = await connect.withPassword(password);

              if (!connected) {
                setError('Invalid code. Use beme.dev for this demo.');
                setPending(false);
              }
            }}
          >
            <label htmlFor='password'>Access code</label>
            <input
              id='password'
              type='password'
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder='beme.dev'
              autoComplete='current-password'
              required
            />
            <button type='submit' disabled={pending}>
              {pending ? 'Verifying…' : 'Connect'}
            </button>
            {error ? <p className='error'>{error}</p> : null}
          </form>
          <p className='hint'>
            Demo code: <code>beme.dev</code>
          </p>
        </section>
      )}

      <section>
        <h2>Seamless redirect</h2>
        <p>
          The same page accepts a <code>code</code> query parameter, so a central
          connexion page can send visitors back without a password prompt:
        </p>
        <p>
          <code>/connexion?code=beme.dev&amp;redirect=/dashboard</code>
        </p>
      </section>
    </>
  );
}
