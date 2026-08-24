import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchJson } from '../utils/httpClient.js';
import { getEpisodes } from './episode.service.js';
import type { Episode } from '../types/episode.types.js';

vi.mock('../utils/httpClient.js', () => ({
  fetchJson: vi.fn(),
}));

const mockedFetchJson = vi.mocked(fetchJson);

function makeEpisode(id: number): Episode {
  return {
    id,
    name: `Episode ${id}`,
    air_date: '',
    episode: `S01E0${id}`,
    characters: [],
    url: `https://rickandmortyapi.com/api/episode/${id}`,
    created: '',
  };
}

beforeEach(() => {
  mockedFetchJson.mockReset();
});

describe('getEpisodes', () => {
  it('normalizes a single-episode response into an array', async () => {
    mockedFetchJson.mockResolvedValue(makeEpisode(28));

    const result = await getEpisodes('28');

    expect(result).toEqual([makeEpisode(28)]);
    expect(mockedFetchJson).toHaveBeenCalledWith(expect.stringContaining('/episode/28'));
  });

  it('returns a multi-episode array response as-is', async () => {
    const episodes = [makeEpisode(10), makeEpisode(28)];
    mockedFetchJson.mockResolvedValue(episodes);

    const result = await getEpisodes('10,28');

    expect(result).toEqual(episodes);
    expect(mockedFetchJson).toHaveBeenCalledWith(expect.stringContaining('/episode/10,28'));
  });

  it('propagates errors from the http client (e.g. not found)', async () => {
    mockedFetchJson.mockRejectedValue(new Error('not found'));

    await expect(getEpisodes('9999')).rejects.toThrow('not found');
  });
});
