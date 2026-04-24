import type { JudgeData, JudgeResult } from "../types";
import { JUDGE_ENERGY, JUDGE_HEIGHTS, JUDGE_WINDOWS } from "../constants";

export function judgeHit(deltaSec: number): JudgeData {
  const abs = Math.abs(deltaSec);

  let result: JudgeResult = "miss";

  if (abs <= JUDGE_WINDOWS.perfect) {
    result = "perfect";
  } else if (abs <= JUDGE_WINDOWS.great) {
    result = "great";
  } else if (abs <= JUDGE_WINDOWS.good) {
    result = "good";
  }

  return {
    result,
    height: JUDGE_HEIGHTS[result],
    energyDelta: JUDGE_ENERGY[result],
  };
}
