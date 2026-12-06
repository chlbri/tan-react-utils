import { createGuardian } from '@bemedev/react-guardian';

/**
 * Shared guardian used by the demo application.
 *
 * Every method is a bound arrow function, so it can be used directly without
 * referencing the guardian object.
 */
export const {
  clearCode,
  connect,
  connectSeamless,
  connectWithPassword,
  disconnect,
  getCode,
  guard,
  isConnected,
  useConnected,
  setCode,
  useCode,
} = createGuardian('/connexion');
