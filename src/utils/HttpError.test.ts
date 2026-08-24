import { describe, expect, it } from 'vitest';
import { HttpError } from './HttpError.js';

describe('HttpError', () => {
  it('exposes the status code and message', () => {
    const error = new HttpError(404, 'Character not found');

    expect(error.status).toBe(404);
    expect(error.message).toBe('Character not found');
  });

  it('is an instance of Error', () => {
    const error = new HttpError(500, 'boom');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('HttpError');
  });
});
