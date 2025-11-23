function roundTo(value: number, dp: number): string {
  const f = 10 ** dp;
  const rounded = Math.round((value + Number.EPSILON) * f) / f;
  return rounded.toFixed(dp);
}

export function avg2(nums: number[]): string {
  if (!Array.isArray(nums) || nums.length === 0) return '0.00';
  const sum = nums.reduce((a, b) => a + b, 0);
  return roundTo(sum / nums.length, 2);
}
