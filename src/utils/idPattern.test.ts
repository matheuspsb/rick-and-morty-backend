import { describe, expect, it } from 'vitest';
import { ID_LIST_PATTERN, SINGLE_ID_PATTERN } from './idPattern.js';

describe('SINGLE_ID_PATTERN', () => {
  it.each(['1', '28', '999999'])('matches a plain number: %s', (value) => {
    expect(SINGLE_ID_PATTERN.test(value)).toBe(true);
  });

  it.each(['', 'abc', '1,2', '1.5', '-1', '1 ', ' 1', '../1'])('rejects non-numeric input: %s', (value) => {
    expect(SINGLE_ID_PATTERN.test(value)).toBe(false);
  });
});

describe('ID_LIST_PATTERN', () => {
  it.each(['1', '10,28', '1,2,3'])('matches a number or a comma-separated list of numbers: %s', (value) => {
    expect(ID_LIST_PATTERN.test(value)).toBe(true);
  });

  it.each(['', 'abc', '10,', ',10', '10,,28', '1.5', '-1'])('rejects malformed input: %s', (value) => {
    expect(ID_LIST_PATTERN.test(value)).toBe(false);
  });
});
