import { createMachine, type } from '@bemedev/app';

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
