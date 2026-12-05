import { defaultNavigate } from './browser';
import { clearCode } from './session';

/**
 * Options accepted by {@linkcode disconnect}.
 */
export type DisconnectOptions = {
  /**
   * Page to open after disconnection.
   *
   * When omitted, the visitor stays on the current page.
   */
  redirectTo?: string;

  /**
   * Navigation implementation.
   *
   * Defaults to `window.location.replace`.
   */
  navigate?: (href: string) => void;
};

/**
 * Disconnects the visitor by removing the access code from `sessionStorage`.
 *
 * @param options - Disconnection options.
 *
 * @see -- type {@linkcode DisconnectOptions}
 */
export function disconnect(options: DisconnectOptions = {}): void {
  clearCode();

  if (!options.redirectTo) return;

  const navigate = options.navigate ?? defaultNavigate;

  navigate(options.redirectTo);
}
