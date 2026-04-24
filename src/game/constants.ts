export const JUDGE_WINDOWS = {
  perfect: 0.05,
  great: 0.1,
  good: 0.16,
} as const;

export const JUDGE_HEIGHTS = {
  perfect: 120,
  great: 84,
  good: 48,
  miss: 0,
} as const;

export const JUDGE_ENERGY = {
  perfect: 4,
  great: 2,
  good: -3,
  miss: -12,
} as const;
