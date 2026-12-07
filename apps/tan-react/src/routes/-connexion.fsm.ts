import { createMachine, type } from '@bemedev/app';

/**
 * Connexion form state machine tracking the pending request and its error.
 *
 * The `CONNECT` event toggles `pending` around the `connect` action, while `RESET`
 * clears the current error.
 */
export default createMachine(
  '-connexion',
  {
    on: {
      CONNECT: { actions: ['pendingTrue', 'connect', 'pendingFalse'] },
      RESET: { actions: ['reset'] },
    },
  },

  {
    context: type(({ partial }) => partial({ error: 'string', pending: 'boolean' })),
    eventsMap: type({ CONNECT: 'string', RESET: 'never' }),
  },
).provideOptions(({ assign, erase }) => ({
  actions: {
    pendingFalse: assign('pending', () => false),
    pendingTrue: assign('pending', () => true),
    reset: erase('error'),
  },
}));
