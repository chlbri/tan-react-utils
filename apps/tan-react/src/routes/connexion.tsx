import { interpret, sleep } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { useEffect } from 'react';

import { connectWithPassword, isConnected } from '../services/guardian';
import machine from './-connexion.fsm';

const service = interpret(machine, { context: {} });

/**
 * Public connexion route supporting password and seamless connections.
 */
export const Route = createFileRoute('/connexion')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { code?: string; redirect?: string } => ({
    code: typeof search.code === 'string' ? search.code : undefined,
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),

  beforeLoad: async () => {
    const connected = await isConnected();
    if (connected) throw redirect({ to: '/dashboard' });
  },

  component: () => {
    const _navigate = Route.useNavigate();
    const navigate = (to: string) => _navigate({ to, replace: true });

    service.addOptions(({ assign }) => ({
      actions: {
        connect: assign(
          'error',
          {
            CONNECT: async ({ payload }) => {
              await sleep(2_000);
              const connected = await connectWithPassword(payload, {
                navigate,
                to: '/dashboard',
              });

              if (!connected) return 'Invalid code. Use beme.dev for this demo.';
            },
          },
          {
            catch: () =>
              assign('error', () => 'Invalid code. Use beme.dev for this demo.'),
          },
        ),
      },
    }));

    useEffect(() => {
      service.start();
      return service.stop;
    }, []);

    const { Wrapper } = useService(service);

    return (
      <>
        <h1>Connexion</h1>
        <p>
          This page is public. Protected pages call{' '}
          <code>createGuardian('/connexion')</code> and send you here when the
          session is missing or invalid.
        </p>
        <Wrapper
          hook={() => {
            const { redirect } = Route.useSearch();
            return redirect;
          }}
        >
          {(_, redirect) =>
            redirect && (
              <p>
                After connecting you will be redirected to <code>{redirect}</code>.
              </p>
            )
          }
        </Wrapper>
        <Wrapper
          hook={() => {
            const { code } = Route.useSearch();
            return code;
          }}
        >
          {(_, code) =>
            code ? (
              <section>
                <h2>Seamless connection</h2>
                <p>
                  A <code>code</code> query parameter was detected. Verifying it on
                  the server…
                </p>
                <Wrapper selector={s => s.context.error}>
                  {error => {
                    return !!error && <p className='error'>{error}</p>;
                  }}
                </Wrapper>
              </section>
            ) : (
              <section>
                <h2>Connect with a password</h2>

                <form
                  className='form flex flex-col space-y-4'
                  onSubmit={async event => {
                    event.preventDefault();

                    const payload = String(
                      new FormData(event.currentTarget).get('password') ?? '',
                    );

                    service.send({ type: 'CONNECT', payload });
                  }}
                >
                  <label htmlFor='password'>Access code</label>
                  <input
                    id='password'
                    name='password'
                    type='password'
                    placeholder='beme.dev'
                    autoComplete='current-password'
                    onInput={() => service.send('RESET')}
                    required
                  />

                  <Wrapper selector={s => !!s.context.pending}>
                    {pending => (
                      <div className='flex h-24 flex-col space-y-3'>
                        <button
                          type='submit'
                          disabled={pending}
                          className='text-white'
                        >
                          {pending ? 'Verifying…' : 'Connect'}
                        </button>
                        <Wrapper selector={s => s.context.error}>
                          {error => {
                            return !!error && <p className='error'>{error}</p>;
                          }}
                        </Wrapper>
                      </div>
                    )}
                  </Wrapper>
                </form>
                <p className='hint mt-1.5'>
                  Demo code: <code className='italic'>beme.dev</code>
                </p>
              </section>
            )
          }
        </Wrapper>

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
  },
});
