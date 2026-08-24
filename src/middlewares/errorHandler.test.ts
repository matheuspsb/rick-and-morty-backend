import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { errorHandler } from './errorHandler.js';
import { HttpError } from '../utils/HttpError.js';

function makeRes() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res as unknown as Response;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('errorHandler', () => {
  it('responds with the status and message of an HttpError', () => {
    const res = makeRes();
    const next: NextFunction = vi.fn();

    errorHandler(new HttpError(404, 'Character not found'), {} as Request, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Character not found' });
  });

  it('responds with 500 and a generic message for unknown errors, and logs it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = makeRes();
    const next: NextFunction = vi.fn();
    const error = new Error('something unexpected');

    errorHandler(error, {} as Request, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    expect(console.error).toHaveBeenCalledWith(error);
  });
});
