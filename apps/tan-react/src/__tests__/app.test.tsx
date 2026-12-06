import { createGuardian } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test';

import { SECRET, renderApp, resetApp } from './test-utils';

beforeEach(resetApp);

afterEach(resetApp);

describe('public pages', () => {
  test('render the about page', async () => {
    const { findByRole, findByText } = renderApp('/about');

    expect(await findByRole('heading', { name: 'About' })).toBeDefined();
    expect(await findByText(/This page is public/)).toBeDefined();
    expect(await findByText(/Tailwind CSS v4 is enabled/)).toBeDefined();
    expect(await findByText('How the guard works')).toBeDefined();
  });

  test('render the root navigation links', async () => {
    const { findByRole, findAllByRole } = renderApp('/about');

    for (const name of ['Home', 'About', 'Dashboard', 'Profile', 'Settings']) {
      expect(await findByRole('link', { name })).toBeDefined();
    }

    expect(
      (await findAllByRole('link', { name: 'Connexion' })).length,
    ).toBeGreaterThan(0);
  });

  test('show a disconnected session badge by default', async () => {
    const { findByText } = renderApp('/about');

    expect(await findByText('Disconnected')).toBeDefined();
  });

  test('show a connected session badge with a session', async () => {
    await createGuardian('/connexion').setCode(SECRET);
    const { findByText } = renderApp('/about');

    expect(await findByText('Connected')).toBeDefined();
  });
});
