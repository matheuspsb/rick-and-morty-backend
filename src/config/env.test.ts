import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const originalPort = process.env.PORT;
const originalBaseUrl = process.env.BASE_URL;

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();

  if (originalPort === undefined) {
    delete process.env.PORT;
  } else {
    process.env.PORT = originalPort;
  }

  if (originalBaseUrl === undefined) {
    delete process.env.BASE_URL;
  } else {
    process.env.BASE_URL = originalBaseUrl;
  }
});

describe('config', () => {
  it('defaults port to 3000 and baseUrl to the rick and morty api when unset', async () => {
    delete process.env.PORT;
    delete process.env.BASE_URL;

    const { config } = await import('./env.js');

    expect(config.port).toBe(3000);
    expect(config.baseUrl).toBe('https://rickandmortyapi.com/api');
  });

  it('reads PORT and BASE_URL from the environment when set', async () => {
    process.env.PORT = '4000';
    process.env.BASE_URL = 'https://example.com/api';

    const { config } = await import('./env.js');

    expect(config.port).toBe(4000);
    expect(config.baseUrl).toBe('https://example.com/api');
  });

  it('throws for a non-numeric PORT', async () => {
    process.env.PORT = 'abc';

    await expect(import('./env.js')).rejects.toThrow('Invalid PORT');
  });

  it('throws for a PORT outside the valid range', async () => {
    process.env.PORT = '70000';

    await expect(import('./env.js')).rejects.toThrow('Invalid PORT');
  });

  it('re-throws non-ENOENT errors raised while loading .env', async () => {
    const error = Object.assign(new Error('permission denied'), { code: 'EACCES' });
    vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {
      throw error;
    });

    await expect(import('./env.js')).rejects.toThrow('permission denied');
  });

  it('silently continues when .env is missing (ENOENT)', async () => {
    const error = Object.assign(new Error('no such file'), { code: 'ENOENT' });
    vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {
      throw error;
    });
    delete process.env.PORT;

    const { config } = await import('./env.js');

    expect(config.port).toBe(3000);
  });
});
