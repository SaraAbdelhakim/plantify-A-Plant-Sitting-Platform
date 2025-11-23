import { describe, it, expect } from 'vitest';
import { avg2 } from '../src/utils/avg';

describe('avg2 edge cases', () => {
  it('handles single element', () => {
    expect(avg2([4.499])).toBe('4.50');
  });

  it('handles large arrays consistently', () => {
    const arr = new Array(1000).fill(5);
    expect(avg2(arr)).toBe('5.00');
  });
});
