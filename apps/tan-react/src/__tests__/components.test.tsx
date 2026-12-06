import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { DebouncedSearch } from '../components/DebouncedSearch';
import { MachineCounter } from '../components/MachineCounter';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MachineCounter', () => {
  test('start, count and stop the machine', async () => {
    const user = userEvent.setup();
    render(<MachineCounter />);

    expect(screen.getByTestId('machine-value').textContent).toContain('state: idle');

    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByTestId('machine-value').textContent).toContain(
      'state: running',
    );

    await user.click(screen.getByRole('button', { name: '+1' }));
    await user.click(screen.getByRole('button', { name: '+1' }));
    expect(screen.getByTestId('machine-value').textContent).toContain('count: 2');

    await user.click(screen.getByRole('button', { name: '-1' }));
    expect(screen.getByTestId('machine-value').textContent).toContain('count: 1');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('machine-value').textContent).toContain('count: 0');

    await user.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByTestId('machine-value').textContent).toContain('state: idle');
  });

  test('disable the count actions while idle', () => {
    render(<MachineCounter />);

    for (const name of ['-1', '+1', 'Reset']) {
      const button = screen.getByRole('button', { name }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    }
  });
});

describe('DebouncedSearch', () => {
  test('show the immediate value before the debounced one', async () => {
    const user = userEvent.setup();
    render(<DebouncedSearch />);

    await user.type(screen.getByRole('searchbox'), 'abc');

    expect(screen.getAllByText('abc')).toHaveLength(1);

    await vi.waitFor(() => {
      expect(screen.getAllByText('abc')).toHaveLength(2);
    });
  });
});
