import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchJson } from '../utils/httpClient.js';
import { getCharacterById, getCharactersByUrls, getCharactersFromEpisodes } from './character.service.js';
import type { Character } from '../types/character.types.js';
import type { Episode } from '../types/episode.types.js';

vi.mock('../utils/httpClient.js', () => ({
  fetchJson: vi.fn(),
}));

const mockedFetchJson = vi.mocked(fetchJson);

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

beforeEach(() => {
  mockedFetchJson.mockReset();
});

describe('getCharacterById', () => {
  it('requests the character by id and returns it', async () => {
    const character = makeCharacter(2);
    mockedFetchJson.mockResolvedValue(character);

    const result = await getCharacterById('2');

    expect(result).toEqual(character);
    expect(mockedFetchJson).toHaveBeenCalledWith(expect.stringContaining('/character/2'));
  });
});

describe('getCharactersByUrls', () => {
  it('returns an empty array without calling the api when there are no urls', async () => {
    const result = await getCharactersByUrls([]);

    expect(result).toEqual([]);
    expect(mockedFetchJson).not.toHaveBeenCalled();
  });

  it('deduplicates ids extracted from the urls into a single batched request', async () => {
    mockedFetchJson.mockResolvedValue([makeCharacter(1), makeCharacter(2)]);

    await getCharactersByUrls([
      'https://rickandmortyapi.com/api/character/1',
      'https://rickandmortyapi.com/api/character/2',
      'https://rickandmortyapi.com/api/character/1',
    ]);

    expect(mockedFetchJson).toHaveBeenCalledTimes(1);
    expect(mockedFetchJson).toHaveBeenCalledWith(expect.stringContaining('/character/1,2'));
  });

  it('normalizes a single-object response (one unique id) into an array', async () => {
    mockedFetchJson.mockResolvedValue(makeCharacter(1));

    const result = await getCharactersByUrls(['https://rickandmortyapi.com/api/character/1']);

    expect(result).toEqual([makeCharacter(1)]);
  });

  it('returns an array response as-is', async () => {
    const characters = [makeCharacter(1), makeCharacter(2)];
    mockedFetchJson.mockResolvedValue(characters);

    const result = await getCharactersByUrls([
      'https://rickandmortyapi.com/api/character/1',
      'https://rickandmortyapi.com/api/character/2',
    ]);

    expect(result).toEqual(characters);
  });
});

describe('getCharactersFromEpisodes', () => {
  it('collects and deduplicates character urls across multiple episodes', async () => {
    mockedFetchJson.mockResolvedValue([makeCharacter(1), makeCharacter(2)]);

    const episodes = [
      makeEpisode(10, [
        'https://rickandmortyapi.com/api/character/1',
        'https://rickandmortyapi.com/api/character/2',
      ]),
      makeEpisode(28, [
        'https://rickandmortyapi.com/api/character/2',
        'https://rickandmortyapi.com/api/character/1',
      ]),
    ];

    await getCharactersFromEpisodes(episodes);

    expect(mockedFetchJson).toHaveBeenCalledTimes(1);
    expect(mockedFetchJson).toHaveBeenCalledWith(expect.stringContaining('/character/1,2'));
  });

  it('returns an empty array when episodes have no characters', async () => {
    const result = await getCharactersFromEpisodes([makeEpisode(1, [])]);

    expect(result).toEqual([]);
    expect(mockedFetchJson).not.toHaveBeenCalled();
  });
});
