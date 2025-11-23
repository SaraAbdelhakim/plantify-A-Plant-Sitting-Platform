import { describe, it, expect } from 'vitest';
import { avg2 } from '../src/utils/avg';

describe('avg2', () => {
  it('returns 0.00 for empty array', () => {
    expect(avg2([])).toBe('0.00');
  });

  it('averages integers and fixes to 2 decimals', () => {
    expect(avg2([5, 4, 3])).toBe('4.00');  // 12/3
  });

  it('averages floats and fixes to 2 decimals (rounding)', () => {
    expect(avg2([4.555, 4.555])).toBe('4.56');
  });
});
