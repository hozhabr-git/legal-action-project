import { describe, it, expect } from 'vitest';
import { toJalali } from '../lib/jalali';

describe('Jalali date utilities', () => {
  it('should format a date to Jalali', () => {
    const result = toJalali('2024-03-21');
    expect(result).toMatch(/\d{4}\/\d{2}\/\d{2}/);
  });
});
