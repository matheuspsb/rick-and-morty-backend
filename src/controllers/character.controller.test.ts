import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { getCharacterById } from '../services/character.service.js';
import { getCharacter } from './character.controller.js';
import type { Character } from '../types/character.types.js';

vi.mock('../services/character.service.js', () => ({
  getCharacterById: vi.fn(),
}));

const mockedGetCharacterById = vi.mocked(getCharacterById);

function makeRes() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res as unknown as Response;
}

const character: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: '',
  episode: [],
  url: 'https://rickandmortyapi.com/api/character/2',
  created: '',
};

beforeEach(() => {
  mockedGetCharacterById.mockReset();
});

describe('getCharacter', () => {
  it('responds with the character for a valid id', async () => {
    mockedGetCharacterById.mockResolvedValue(character);
    const req = { params: { id: '2' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharacter(req, res, next);

    expect(mockedGetCharacterById).toHaveBeenCalledWith('2');
    expect(res.json).toHaveBeenCalledWith(character);
    expect(next).not.toHaveBeenCalled();
  });

  it('responds with 400 and skips the service call when id is missing', async () => {
    const req = { params: {} } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharacter(req, res, next);

    expect(mockedGetCharacterById).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'id must be a number' });
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    ['letters', 'abc'],
    ['a comma-separated list', '1,2'],
    ['a decimal', '1.5'],
    ['a negative number', '-1'],
    ['an encoded path segment', '..%2f..%2flocation'],
  ])('responds with 400 and skips the service call for a malformed id (%s: %s)', async (_label, id) => {
    const req = { params: { id } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharacter(req, res, next);

    expect(mockedGetCharacterById).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'id must be a number' });
  });

  it('forwards service errors to the error-handling middleware', async () => {
    const error = new Error('boom');
    mockedGetCharacterById.mockRejectedValue(error);
    const req = { params: { id: '999999' } } as unknown as Request;
    const res = makeRes();
    const next: NextFunction = vi.fn();

    await getCharacter(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.json).not.toHaveBeenCalled();
  });
});
