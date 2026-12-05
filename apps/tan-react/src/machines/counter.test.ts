import { afterEach, describe, expect, test } from 'vite-plus/test';

import { createCounterService } from './counter';

const services: { dispose: () => void }[] = [];

/**
 * Creates a started counter service tracked for cleanup.
 *
 * @param count - Initial counter value.
 *
 * @returns The started service.
 */
function startService(count = 0) {
  const service = createCounterService({ count });
  service.start();
  services.push(service);
  return service;
}

afterEach(() => {
  for (const service of services.splice(0)) service.dispose();
});

describe('counter machine', () => {
  test('start in the idle state', () => {
    const service = startService();

    expect(service.value).toBe('idle');
    expect(service.context?.count).toBe(0);
  });

  test('accept an initial count', () => {
    const service = startService(5);

    expect(service.context?.count).toBe(5);
  });

  test('move to running state', async () => {
    const service = startService();

    await service.send('START');

    expect(service.value).toBe('running');
  });

  test('increment and decrement the count', async () => {
    const service = startService();
    await service.send('START');

    await service.send('INCREMENT');
    expect(service.context?.count).toBe(1);

    await service.send('INCREMENT');
    expect(service.context?.count).toBe(2);

    await service.send('DECREMENT');
    expect(service.context?.count).toBe(1);
  });

  test('reset the count', async () => {
    const service = startService();
    await service.send('START');
    await service.send('INCREMENT');

    await service.send('RESET');

    expect(service.context?.count).toBe(0);
  });

  test('stop back to the idle state', async () => {
    const service = startService();
    await service.send('START');

    await service.send('STOP');

    expect(service.value).toBe('idle');
  });
});
