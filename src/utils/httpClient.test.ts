import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchJson } from './httpClient.js';

describe('fetchJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resolves with the parsed json body on a successful response', async () => {
    const json = vi.fn().mockResolvedValue({ id: 1, name: 'Rick Sanchez' });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json }),
    );

    const result = await fetchJson<{ id: number; name: string }>('https://example.com/character/1');

    expect(result).toEqual({ id: 1, name: 'Rick Sanchez' });
  });

  it('throws an HttpError with the response status when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 404, json: vi.fn() }),
    );

    await expect(fetchJson('https://example.com/character/999')).rejects.toMatchObject({
      status: 404,
      message: expect.stringContaining('404'),
    });
  });

  it('propagates network errors thrown by fetch itself', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    await expect(fetchJson('https://example.com/character/1')).rejects.toThrow('network down');
  });
});
