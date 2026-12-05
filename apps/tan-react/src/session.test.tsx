import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

const { isConnected, getCode, disconnect } = vi.hoisted(() => ({
  isConnected: vi.fn(),
  getCode: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock('@bemedev/react-guardian', () => ({ isConnected, getCode, disconnect }));

import { SessionBadge } from './components/SessionBadge';
import { SessionCode } from './components/SessionCode';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SessionBadge', () => {
  test('show a connected session and allow disconnecting', async () => {
    isConnected.mockResolvedValue(true);
    const user = userEvent.setup();
    render(<SessionBadge />);

    expect(await screen.findByText('Connected')).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Disconnect' }));

    expect(disconnect).toHaveBeenCalledWith({ redirectTo: '/connexion' });
  });

  test('show a disconnected session without a disconnect button', async () => {
    isConnected.mockResolvedValue(false);
    render(<SessionBadge />);

    expect(await screen.findByText('Disconnected')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Disconnect' })).toBeNull();
  });
});

describe('SessionCode', () => {
  test('show the decrypted code', async () => {
    getCode.mockResolvedValue('secret-code');
    render(<SessionCode />);

    expect(await screen.findByText('secret-code')).toBeDefined();
  });

  test('show a placeholder when there is no session', async () => {
    getCode.mockResolvedValue(null);
    render(<SessionCode />);

    expect(await screen.findByText('not connected')).toBeDefined();
  });
});
