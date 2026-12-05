import { defaultNavigate, readUrlCode, readUrlRedirect } from './browser';
import { DEFAULT_REDIRECT, OPEN_CODE } from './constants';
import { expandFn } from './libs/bemedev/globals/utils/expandFn';
import { setCode } from './session';
import { verifyCode } from './verify';

/**
 * Options accepted by {@linkcode connect}.
 */
export type ConnectOptions = {
  /**
   * Password entered by the visitor.
   *
   * When omitted, {@linkcode connect} runs the seamless variant and reads the code
   * from the `code` query parameter.
   */
  password?: string;

  /**
   * Page to open after a successful connection.
   *
   * Defaults to the `redirect` query parameter, then to `/`.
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
 * Connects the visitor with or without a password.
 *
 * - With `options.password`, the entered password is verified on the server.
 * - Without `options.password`, the `code` query parameter is read from the current
 *   URL and verified on the server. This is the seamless redirect variant used when a
 *   connexion page sends the visitor back to the client website.
 *
 * On success the verified code is stored in `sessionStorage`, the visitor is sent to
 * the requested page, and the function resolves to `true`. On failure nothing is
 * stored or navigated, and the function resolves to `false`.
 *
 * @param options - Connection options.
 *
 * @returns `true` when the visitor is connected, `false` otherwise.
 *
 * @see -- type {@linkcode ConnectOptions}
 */
export const connect = expandFn(
  async (options: ConnectOptions = {}): Promise<boolean> => {
    const code = options.password ?? readUrlCode() ?? '';
    const valid = await verifyCode({ data: code });

    if (!valid) return false;

    await setCode(code || OPEN_CODE);

    const target = options.redirectTo ?? readUrlRedirect() ?? DEFAULT_REDIRECT;
    const navigate = options.navigate ?? defaultNavigate;

    navigate(target);

    return true;
  },
  {
    /**
     * Connects the visitor with a password.
     *
     * @param password - Password entered by the visitor.
     * @param options - Connection options without the password.
     *
     * @returns `true` when the visitor is connected, `false` otherwise.
     *
     * @see {@linkcode connect}
     */
    withPassword: (
      password: string,
      options: Omit<ConnectOptions, 'password'> = {},
    ): Promise<boolean> => connect({ ...options, password }),

    /**
     * Connects the visitor seamlessly from the `code` query parameter.
     *
     * @param options - Connection options without the password.
     *
     * @returns `true` when the visitor is connected, `false` otherwise.
     *
     * @see {@linkcode connect}
     */
    seamless: (options: Omit<ConnectOptions, 'password'> = {}): Promise<boolean> => {
      return connect(options);
    },
  },
);
