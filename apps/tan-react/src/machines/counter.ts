import { createMachine, interpret, type } from '@bemedev/app';

/**
 * Counter state machine with `idle` and `running` states.
 *
 * The `running` state handles the `INCREMENT`, `DECREMENT` and `RESET` events on the
 * `count` context.
 */
export const counterMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { on: { START: '/running' } },
      running: {
        on: {
          STOP: '/idle',
          INCREMENT: { actions: 'increment' },
          DECREMENT: { actions: 'decrement' },
          RESET: { actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({ count: 'number' }),
    eventsMap: type({
      START: 'undefined',
      STOP: 'undefined',
      INCREMENT: 'undefined',
      DECREMENT: 'undefined',
      RESET: 'undefined',
    }),
  },
);

counterMachine.addOptions(({ assign }) => ({
  actions: {
    increment: assign('count', ({ context }) => (context?.count ?? 0) + 1),
    decrement: assign('count', ({ context }) => (context?.count ?? 0) - 1),
    reset: assign('count', () => 0),
  },
}));

/**
 * Creates a counter machine service.
 *
 * @param context - Initial context of the service, defaults to `{ count: 0 }`.
 *
 * @returns A new counter service.
 *
 * @see {@linkcode counterMachine}
 */
export const createCounterService = (context: { count: number } = { count: 0 }) =>
  interpret(counterMachine, { context });
