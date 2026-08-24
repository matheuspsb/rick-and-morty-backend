import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { getEpisodes } from '../services/episode.service.js';
import { getCharactersFromEpisodes } from '../services/character.service.js';
import { getCharactersByEpisode } from './episode.controller.js';
import type { Character } from '../types/character.types.js';
import type { Episode } from '../types/episode.types.js';

vi.mock('../services/episode.service.js', () => ({
  getEpisodes: vi.fn(),
}));

vi.mock('../services/character.service.js', () => ({
  getCharactersFromEpisodes: vi.fn(),
}));

const mockedGetEpisodes = vi.mocked(getEpisodes);
const mockedGetCharactersFromEpisodes = vi.mocked(getCharactersFromEpisodes);

function makeRes() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res as unknown as Response;
}

const episode: Episode = {
  id: 28,
  name: 'The Ricklantis Mixup',
  air_date: 'September 10, 2017',
  episode: 'S03E07',
  characters: ['https://rickandmortyapi.com/api/character/1'],
  url: 'https://rickandmortyapi.com/api/episode/28',
  created: '',
};

const characters: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Earth', url: '' },
    image: '',
    episode: [],
    url: 'https://rickandmortyapi.com/api/character/1',
    created: '',
  },
];

beforeEach(() => {
  mockedGetEpisodes.mockReset();
  mockedGetCharactersFromEpisodes.mockReset();
});

describe('getCharactersByEpisode', () => {
  it('returns the characters for a single episode id', async () => {
    mockedGetEpisodes.mockResolvedValue([episode]);
    mockedGetCharactersFromEpisodes.mockResolvedValue(characters);
    const req = { params: { ids: '28' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(mockedGetEpisodes).toHaveBeenCalledWith('28');
    expect(mockedGetCharactersFromEpisodes).toHaveBeenCalledWith([episode]);
    expect(res.json).toHaveBeenCalledWith(characters);
    expect(next).not.toHaveBeenCalled();
  });

  it('accepts a comma-separated list of episode ids', async () => {
    mockedGetEpisodes.mockResolvedValue([episode]);
    mockedGetCharactersFromEpisodes.mockResolvedValue(characters);
    const req = { params: { ids: '10,28' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(mockedGetEpisodes).toHaveBeenCalledWith('10,28');
    expect(res.json).toHaveBeenCalledWith(characters);
  });

  it.each([
    ['letters', 'abc'],
    ['empty string', ''],
    ['trailing comma', '10,'],
    ['leading comma', ',10'],
    ['double comma', '10,,28'],
    ['decimal', '1.5'],
    ['negative number', '-1'],
  ])('rejects malformed ids (%s: %s) with 400 and skips the services', async (_label, ids) => {
    const req = { params: { ids } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockedGetEpisodes).not.toHaveBeenCalled();
    expect(mockedGetCharactersFromEpisodes).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('responds with 400 when ids param is missing', async () => {
    const req = { params: {} } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockedGetEpisodes).not.toHaveBeenCalled();
  });

  it('forwards errors from the episode service to the error-handling middleware', async () => {
    const error = new Error('episode not found');
    mockedGetEpisodes.mockRejectedValue(error);
    const req = { params: { ids: '9999' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(mockedGetCharactersFromEpisodes).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('forwards errors from the character service to the error-handling middleware', async () => {
    mockedGetEpisodes.mockResolvedValue([episode]);
    const error = new Error('character batch failed');
    mockedGetCharactersFromEpisodes.mockRejectedValue(error);
    const req = { params: { ids: '28' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharactersByEpisode(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.json).not.toHaveBeenCalled();
  });
});
