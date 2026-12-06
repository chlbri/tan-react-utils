import {
  defaultNavigate,
  getCurrentUrl,
  getDocument,
  getSessionStorage,
  readCookie,
  readUrlCode,
  readUrlRedirect,
  removeCookie,
  serializeCookieOptions,
  writeCookie,
} from '@bemedev/react-guardian/browser';
import { CODE_PARAM, REDIRECT_PARAM } from '@bemedev/react-guardian/constants';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('getSessionStorage', () => {
  test('return the browser session storage', () => {
    expect(getSessionStorage()).toBe(window.sessionStorage);
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(getSessionStorage()).toBeUndefined();
  });

  test('return undefined when session storage access throws', () => {
    vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(getSessionStorage()).toBeUndefined();
  });
});

describe('getDocument', () => {
  test('return the browser document', () => {
    expect(getDocument()).toBe(window.document);
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(getDocument()).toBeUndefined();
  });
});

describe('getCurrentUrl', () => {
  test('return the current browser URL', () => {
    window.history.replaceState({}, '', '/dashboard?page=1');

    expect(getCurrentUrl()?.href).toBe(
      'https://client.example.com/dashboard?page=1',
    );
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(getCurrentUrl()).toBeUndefined();
  });
});

describe('defaultNavigate', () => {
  test('replace the current location', () => {
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
    });

    defaultNavigate('/connexion');

    expect(replace).toHaveBeenCalledWith('/connexion');
  });

  test('do nothing during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(() => defaultNavigate('/connexion')).not.toThrow();
  });
});

describe('readUrlCode', () => {
  test('read the code query parameter', () => {
    window.history.replaceState({}, '', `/?${CODE_PARAM}=secret`);

    expect(readUrlCode()).toBe('secret');
  });

  test('return undefined when the parameter is missing', () => {
    window.history.replaceState({}, '', '/');

    expect(readUrlCode()).toBeUndefined();
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(readUrlCode()).toBeUndefined();
  });
});

describe('readUrlRedirect', () => {
  test('read the redirect query parameter', () => {
    window.history.replaceState({}, '', `/?${REDIRECT_PARAM}=/dashboard`);

    expect(readUrlRedirect()).toBe('/dashboard');
  });

  test('return undefined when the parameter is missing', () => {
    window.history.replaceState({}, '', '/');

    expect(readUrlRedirect()).toBeUndefined();
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(readUrlRedirect()).toBeUndefined();
  });
});

describe('readCookie', () => {
  test('read a written cookie', () => {
    writeCookie('demo', 'value');

    expect(readCookie('demo')).toBe('value');
  });

  test('return undefined for a missing cookie', () => {
    expect(readCookie('missing')).toBeUndefined();
  });

  test('return undefined during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(readCookie('demo')).toBeUndefined();
  });
});

describe('writeCookie', () => {
  test('do nothing during server rendering', () => {
    vi.stubGlobal('window', undefined);

    expect(() => writeCookie('demo', 'value')).not.toThrow();
  });
});

describe('serializeCookieOptions', () => {
  test('default to the root path', () => {
    expect(serializeCookieOptions()).toBe('Path=/');
  });

  test('serialize every supported attribute', () => {
    const expires = new Date('2031-01-01T00:00:00Z');

    expect(
      serializeCookieOptions({
        path: '/app',
        domain: 'example.com',
        expires,
        maxAge: 60.8,
        secure: true,
        httpOnly: true,
        sameSite: 'lax',
        priority: 'high',
        partitioned: true,
      }),
    ).toBe(
      `Path=/app; Domain=example.com; Expires=${expires.toUTCString()}; Max-Age=60; Secure; HttpOnly; SameSite=Lax; Priority=High; Partitioned`,
    );
  });

  test('omit disabled attributes', () => {
    expect(
      serializeCookieOptions({
        secure: false,
        httpOnly: false,
        partitioned: false,
        sameSite: 'none',
        priority: 'low',
      }),
    ).toBe('Path=/; SameSite=None; Priority=Low');
  });
});

describe('removeCookie', () => {
  test('expire a written cookie', () => {
    writeCookie('demo', 'value');

    expect(readCookie('demo')).toBe('value');

    removeCookie('demo');

    expect(readCookie('demo')).toBeUndefined();
  });
});
