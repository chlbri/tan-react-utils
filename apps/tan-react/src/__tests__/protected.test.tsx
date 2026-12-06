import { createGuardian } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { ENV_NAME, SECRET, renderApp, resetApp } from './test-utils';

beforeEach(resetApp);

afterEach(resetApp);

describe('protected routes', () => {
  test('redirect to the connexion page without a session', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const { findByRole } = renderApp('/dashboard');

    const heading = await findByRole('heading', { name: 'Connexion' });

    expect(heading).toBeDefined();
  });

  test('render the dashboard with a session', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await createGuardian('/connexion').setCode(SECRET);

    const { findByRole, findByText } = renderApp('/dashboard');

    expect(await findByRole('heading', { name: 'Dashboard' })).toBeDefined();
    expect(await findByText(SECRET)).toBeDefined();
  });

  test('render the home page with its demos', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await createGuardian('/connexion').setCode(SECRET);

    const { findByRole, findByText } = renderApp('/');

    expect(
      await findByRole('heading', { name: 'TanStack Start + React Guardian' }),
    ).toBeDefined();
    expect(await findByText(/state machine/)).toBeDefined();
    expect(await findByText(/debounced value/)).toBeDefined();
  });

  test('render the profile page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await createGuardian('/connexion').setCode(SECRET);

    const { findByRole, findByText } = renderApp('/profile');

    expect(await findByRole('heading', { name: 'Profile' })).toBeDefined();
    expect(await findByText('Bemedev client')).toBeDefined();
  });

  test('render the settings page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await createGuardian('/connexion').setCode(SECRET);

    const { findByRole, findByText } = renderApp('/settings');

    expect(await findByRole('heading', { name: 'Settings' })).toBeDefined();
    expect(await findByText('Guard configuration')).toBeDefined();
  });
});
