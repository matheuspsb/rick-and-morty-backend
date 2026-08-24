import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from './app.js';
import type { Character } from './types/character.types.js';
import type { Episode } from './types/episode.types.js';

function makeCharacter(id: number): Character {
  return {
    id,
    name: `Character ${id}`,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Earth', url: '' },
    image: '',
    episode: [],
    url: `https://rickandmortyapi.com/api/character/${id}`,
    created: '',
  };
}

function makeEpisode(id: number, characterUrls: string[]): Episode {
  return {
    id,
    name: `Episode ${id}`,
    air_date: '',
    episode: `S01E0${id}`,
    characters: characterUrls,
    url: `https://rickandmortyapi.com/api/episode/${id}`,
    created: '',
  };
}

type FetchResult = { ok: boolean; status: number; json: () => Promise<unknown> };

function stubFetch(handler: (url: string) => FetchResult) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => handler(url)),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GET /character/:id', () => {
  it('returns 200 with the character for a valid id', async () => {
    stubFetch((url) => {
      expect(url).toContain('/character/2');
      return { ok: true, status: 200, json: async () => makeCharacter(2) };
    });

    const response = await request(app).get('/character/2');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(makeCharacter(2));
  });

  it('returns 400 and never calls the upstream api for a non-numeric id', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await request(app).get('/character/abc');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'id must be a number' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('returns 404 without leaking the upstream url when the character does not exist', async () => {
    stubFetch(() => ({ ok: false, status: 404, json: async () => ({}) }));

    const response = await request(app).get('/character/999999');

    expect(response.status).toBe(404);
    expect(response.body.error).not.toContain('rickandmortyapi.com');
  });
});

describe('GET /episodes/:ids/characters', () => {
  it('returns the characters present in a single episode', async () => {
    stubFetch((url) => {
      if (url.includes('/episode/')) {
        return {
          ok: true,
          status: 200,
          json: async () => makeEpisode(28, ['https://rickandmortyapi.com/api/character/1']),
        };
      }
      return { ok: true, status: 200, json: async () => [makeCharacter(1)] };
    });

    const response = await request(app).get('/episodes/28/characters');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([makeCharacter(1)]);
  });

  it('returns the deduplicated characters across multiple episodes in one batched call', async () => {
    let characterCallCount = 0;

    stubFetch((url) => {
      if (url.includes('/episode/')) {
        expect(url).toContain('/episode/10,28');
        return {
          ok: true,
          status: 200,
          json: async () => [
            makeEpisode(10, [
              'https://rickandmortyapi.com/api/character/1',
              'https://rickandmortyapi.com/api/character/2',
            ]),
            makeEpisode(28, ['https://rickandmortyapi.com/api/character/2']),
          ],
        };
      }

      characterCallCount += 1;
      expect(url).toContain('/character/1,2');
      return { ok: true, status: 200, json: async () => [makeCharacter(1), makeCharacter(2)] };
    });

    const response = await request(app).get('/episodes/10,28/characters');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([makeCharacter(1), makeCharacter(2)]);
    expect(characterCallCount).toBe(1);
  });

  it('returns 400 and never calls the upstream api for malformed ids', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await request(app).get('/episodes/abc/characters');

    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('propagates the upstream status when the episode does not exist', async () => {
    stubFetch(() => ({ ok: false, status: 404, json: async () => ({}) }));

    const response = await request(app).get('/episodes/9999/characters');

    expect(response.status).toBe(404);
  });
});

describe('unmatched routes', () => {
  it('returns a json 404 instead of the express default html page', async () => {
    const response = await request(app).get('/nope');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Route GET /nope not found' });
  });
});
