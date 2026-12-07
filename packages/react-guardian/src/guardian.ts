import { isRedirect, redirect, resolvePath } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import {
  type CookieOptions,
  defaultNavigate,
  readUrlCode,
  readUrlRedirect,
} from './browser';
import { DEFAULT_REDIRECT, OPEN_CODE, REDIRECT_PARAM } from './constants';
import { type Codec, type CryptoOptions, getCodec } from './crypto';
import { type CodeStore, createCodeStore, type GuardianStorage } from './session';
import { Paths } from './types';
import { verifyCode } from './verify';

/**
 * Route options shared by the guardian methods.
 *
 * When `from` is provided, a relative `to` is resolved against it with TanStack
 * Router's `resolvePath`.
 */
export type PathOptions<T extends Paths = '/'> =
  | {
      /** Page to open. */
      to?: Paths<T>;
    }
  | {
      /** Route the target page is resolved from. */
      from: T;

      /** Page to open. */
      to: Paths<T>;
    };

/**
 * Options accepted by {@linkcode Guardian.connect} and its helpers.
 */
export type ConnectOptions<T extends Paths = '/'> = PathOptions<T> & {
  /** Navigation implementation. Defaults to `window.location.replace`. */
  navigate?: (href: string) => void;
};

/**
 * Options accepted by {@linkcode Guardian['disconnect']}.
 */
export type DisconnectOptions<T extends Paths = '/'> = PathOptions<T> & {
  /** Navigation implementation. Defaults to `window.location.replace`. */
  navigate?: (href: string) => void;
};

/**
 * Options accepted by the object form of {@linkcode Guardian.guard}.
 */
export type GuardOptions<T extends Paths = '/'> = {
  /** Route the connexion page is resolved from. */
  from: T;

  /** Connexion page to open. */
  to: Paths<T>;
};

/**
 * Options accepted by {@linkcode createGuardian} and the constructor of the class
 * {@linkcode Guardian}.
 *
 * Cookie attributes and custom codecs are merged into a single object. Custom
 * codecs must provide both `encrypt` and `decrypt`.
 */
export type GuardianOptions = CookieOptions | (CookieOptions & CryptoOptions);

/** Cookie attributes used to detect the cookie storage backend. */
const COOKIE_KEYS = [
  'expires',
  'maxAge',
  'domain',
  'path',
  'secure',
  'httpOnly',
  'sameSite',
  'priority',
  'partitioned',
  'encode',
  'decode',
] as const satisfies readonly (keyof CookieOptions)[];

/**
 * Tells whether at least one cookie attribute is defined.
 *
 * @param options - Merged guardian options.
 *
 * @returns `true` when the cookie storage backend should be used.
 */
function hasCookieOptions(options: GuardianOptions): boolean {
  return COOKIE_KEYS.some(key => options[key] !== undefined);
}

/**
 * Extracts the custom codecs from the merged options.
 *
 * @param options - Merged guardian options.
 *
 * @returns The custom codecs, or `undefined` when none are provided.
 */
function getCryptoOptions(options: GuardianOptions): CryptoOptions | undefined {
  const candidate = options as Partial<CryptoOptions>;

  if (
    typeof candidate.encrypt === 'function' &&
    typeof candidate.decrypt === 'function'
  ) {
    return candidate as CryptoOptions;
  }

  return undefined;
}

/**
 * Callable shape of {@linkcode Guardian.guard}.
 */
export type GuardFunction = {
  /** Guards the configured connexion page. */
  (): Promise<void>;

  /** Guards an explicit connexion page. */
  (to: Paths): Promise<void>;

  /** Guards a connexion page resolved from another route. */
  <T extends Paths = '/'>(options: GuardOptions<T>): Promise<void>;
};

/**
 * Resolves a page against a route.
 *
 * @param options - Route options carrying the page and its base route.
 *
 * @returns The resolved page, or `undefined` when no page was provided.
 */
function resolveTarget(options: {
  from?: unknown;
  to?: unknown;
}): string | undefined {
  const { from, to } = options;
  if (to === undefined) return undefined;
  if (from === undefined) return String(to);
  return resolvePath(String(from), String(to), 'preserve');
}

/**
 * Access gate created by {@linkcode createGuardian}.
 *
 * Every public method is an arrow function bound to the instance, so the methods can
 * be destructured and called without their object:
 *
 * ```ts
 * const { guard, connect, disconnect } = createGuardian('/connexion');
 * ```
 *
 * The code is encrypted with AES-GCM by default (custom codecs can be supplied) and
 * stored either in `sessionStorage` or in a cookie, depending on the storage backend
 * chosen at creation time.
 */
class Guardian<T extends Paths = '/'> {
  /** Connexion page opened by {@linkcode guard}. */
  readonly redirectTo: T;

  /** Storage backend used for the access code. */
  readonly method: GuardianStorage;

  /** Cookie attributes, only used by the `cookie` storage backend. */
  readonly cookieOptions: CookieOptions;

  /** Underlying encrypted code store. */
  private readonly __store: CodeStore;

  /** Resolved codecs used by the seamless connection. */
  private readonly __codec: Codec;

  /** Whether the last performed guard or connection succeeded. */
  private __isConnected: boolean;

  /**
   * Creates a guardian.
   *
   * The cookie backend is selected as soon as at least one cookie attribute is
   * defined; otherwise the code is stored in `sessionStorage`.
   *
   * @param redirectTo - Connexion page opened when the visitor is not connected.
   * @param options - Merged cookie attributes and custom codecs.
   */
  constructor(redirectTo: T, options: GuardianOptions = {}) {
    const crypto = getCryptoOptions(options);

    this.redirectTo = redirectTo;
    this.method = hasCookieOptions(options) ? 'cookie' : 'session';
    this.cookieOptions = options;
    this.__codec = getCodec(crypto);
    this.__store = createCodeStore(this.method, this.cookieOptions, crypto);
    this.__isConnected = false;
  }

  /**
   * Verifies the stored code and redirects disconnected visitors.
   *
   * When the code is missing or invalid, the store is cleared and a TanStack Router
   * redirect is thrown to `to`, carrying the current URL in the `redirect` query
   * parameter. When the code is valid, the guard resolves and the page renders.
   *
   * `sessionStorage` and `document.cookie` only exist in the browser, so the guard
   * returns early during server rendering.
   *
   * The guard accepts no argument, an explicit connexion page, or an object carrying
   * the connexion page and the route it is resolved from. When `from` is provided, a
   * relative `to` is resolved against it with TanStack Router's `resolvePath`.
   *
   * @param target - Connexion page, or connexion page and route options. Defaults to
   *   the configured `redirectTo`.
   *
   * @throws A TanStack Router redirect when the visitor is not connected.
   */
  guard: GuardFunction = async (
    target?: Paths | { from?: string; to: string },
  ): Promise<void> => {
    if (typeof window === 'undefined') {
      this.__isConnected = false;
      return;
    }

    const code = await this.getCode();
    const valid = !!code && (await verifyCode({ data: code }));

    if (valid) {
      this.__isConnected = true;
      return;
    }

    this.clearCode();
    const from = typeof target === 'string' ? undefined : target?.from;
    const to = typeof target === 'string' ? target : target?.to;
    const href = resolveTarget({ from, to }) ?? String(this.redirectTo);
    const connexion = new URL(href, window.location.origin);

    if (!connexion.searchParams.has(REDIRECT_PARAM)) {
      connexion.searchParams.set(REDIRECT_PARAM, window.location.href);
    }

    throw redirect({ href: connexion.toString() });
  };

  /**
   * Connects the visitor with or without a password.
   *
   * - With a password, the entered password is verified on the server.
   * - Without a password, the `code` query parameter is read from the current URL and
   *   verified on the server (seamless redirect).
   *
   * On success the verified code is stored, the visitor is sent to the requested page,
   * and the method resolves to `true`. On failure nothing is stored or navigated, and
   * the method resolves to `false`.
   *
   * When `from` is provided, a relative `to` is resolved against it with TanStack
   * Router's `resolvePath`.
   *
   * @param password - Password entered by the visitor. Omit for the seamless variant.
   * @param options - Connection options.
   *
   * @returns `true` when the visitor is connected, `false` otherwise.
   */
  connect = async <T extends Paths = '/'>(
    password?: string,
    options: ConnectOptions<T> = {},
  ): Promise<boolean> => {
    let code: string | null | undefined = password;

    if (!code) {
      const encrypted = readUrlCode();

      if (encrypted) {
        code = await this.__codec.decrypt(encrypted);
        if (!code) return (this.__isConnected = false);
      }
    }

    const valid = await verifyCode({ data: code ?? '' });
    if (!valid) return (this.__isConnected = false);

    await this.setCode(code || OPEN_CODE);
    const target = resolveTarget(options) ?? readUrlRedirect() ?? DEFAULT_REDIRECT;
    const navigate = options.navigate ?? defaultNavigate;
    navigate(target);
    return (this.__isConnected = true);
  };

  /**
   * Connects the visitor with a password.
   *
   * @param password - Password entered by the visitor.
   * @param options - Connection options.
   *
   * @returns `true` when the visitor is connected, `false` otherwise.
   */
  connectWithPassword = <T extends Paths = '/'>(
    password: string,
    options: ConnectOptions<T> = {},
  ): Promise<boolean> => this.connect(password, options);

  /**
   * Connects the visitor seamlessly from the `code` query parameter.
   *
   * @param options - Connection options.
   *
   * @returns `true` when the visitor is connected, `false` otherwise.
   */
  connectSeamless = <T extends Paths = '/'>(
    options: ConnectOptions<T> = {},
  ): Promise<boolean> => this.connect(undefined, options);

  /**
   * Disconnects the visitor by removing the stored code.
   *
   * When `from` is provided, a relative `to` is resolved against it with TanStack
   * Router's `resolvePath`.
   *
   * @param options - Disconnection options.
   */
  disconnect = <T extends Paths = '/'>(options: DisconnectOptions<T> = {}): void => {
    this.clearCode();

    const target = resolveTarget(options);
    if (!target) return;

    const navigate = options.navigate ?? defaultNavigate;

    navigate(target);
  };

  /**
   * Reads and decrypts the stored access code.
   *
   * @returns The decrypted code, or `null` when no valid code is stored.
   */
  getCode = async (): Promise<string | null> => this.__store.read();

  /**
   * Encrypts and stores an access code.
   *
   * @param code - Code to persist.
   */
  setCode = async (code: string): Promise<void> => this.__store.write(code);

  /**
   * Tells whether an access code is currently stored.
   *
   * This is a client-side check and does not verify the code on the server; use
   * {@linkcode guard} for the full verification.
   *
   * @returns `true` when a code is stored, `false` otherwise.
   */
  isConnected = async (): Promise<boolean> => {
    return (this.__isConnected = (await this.getCode()) !== null);
  };

  /**
   * Removes the stored access code.
   */
  clearCode = (): void => this.__store.remove();

  /**
   * React hook returning whether an access code is currently stored.
   *
   * The value is refreshed whenever {@linkcode isConnected} updates the internal
   * connection state.
   *
   * @returns `true` when a code is stored, `false` otherwise.
   */
  useConnected = (): boolean => {
    const [connected, setConnected] = useState<boolean>(false);

    useEffect(() => {
      let active = true;

      this.isConnected().then(value => {
        if (active) setConnected(value);
      });

      return () => {
        active = false;
      };
    }, [this.__isConnected]);

    return connected;
  };

  /**
   * React hook returning the decrypted access code.
   *
   * @returns The decrypted code, or `null` when no valid code is stored.
   */
  useCode = (): string | null => {
    const [code, setCode] = useState<string | null>(null);

    useEffect(() => {
      let active = true;

      this.getCode().then(value => {
        if (active) setCode(value);
      });

      return () => {
        active = false;
      };
    }, [this.__isConnected]);

    return code;
  };

  /**
   * React hook guarding the current route.
   *
   * Delegates to {@linkcode guard} on mount. A successful guard lets the page render,
   * while a redirect is applied with `window.location.replace`.
   *
   * @returns `true` when the visitor is allowed to see the page.
   */
  useAllowed = (): boolean => {
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
      let active = true;

      this.guard()
        .then(() => {
          if (active) setAllowed(true);
        })
        .catch(error => {
          if (!active) return;
          if (!isRedirect(error)) throw error;

          const href = error.options.href;
          if (href) window.location.replace(href);
        });

      return () => {
        active = false;
      };
    }, [this.__isConnected]);

    return allowed;
  };
}

export type { Guardian };

/**
 * Creates an access gate.
 *
 * The storage backend is inferred from the options: the cookie backend is used as
 * soon as at least one cookie attribute is defined, and `sessionStorage` is used
 * otherwise. Custom codecs must provide both `encrypt` and `decrypt`.
 *
 * @param redirectTo - Connexion page opened when the visitor is not connected.
 * @param options - Merged cookie attributes and custom codecs.
 *
 * @returns A guardian whose methods can be destructured.
 *
 * ```ts
 * const sessionGuardian = createGuardian('/connexion');
 * const cookieGuardian = createGuardian('/connexion', { maxAge: 3600 });
 * const customGuardian = createGuardian('/connexion', { encrypt, decrypt });
 * ```
 */
export function createGuardian<T extends Paths = '/'>(
  redirectTo: T,
  options?: GuardianOptions,
): Guardian<T> {
  return new Guardian<T>(redirectTo, options);
}
