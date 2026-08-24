import { describe, expect, it } from 'vitest';
import { extractIdFromUrl } from './extractId.js';

describe('extractIdFromUrl', () => {
  it('extracts the trailing numeric id from an API url', () => {
    expect(extractIdFromUrl('https://rickandmortyapi.com/api/character/183')).toBe('183');
  });

  it('extracts the id from an episode url', () => {
    expect(extractIdFromUrl('https://rickandmortyapi.com/api/episode/28')).toBe('28');
  });

  it('returns the whole string when there is no slash', () => {
    expect(extractIdFromUrl('183')).toBe('183');
  });

  it('returns an empty string for a url ending in a slash', () => {
    expect(extractIdFromUrl('https://rickandmortyapi.com/api/character/')).toBe('');
  });
});
