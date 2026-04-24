import type { JudgeResult } from "../types";

export class ScoreSystem {
  public score = 0;
  public combo = 0;
  public maxCombo = 0;
  public hits: Record<JudgeResult, number> = {
    perfect: 0,
    great: 0,
    good: 0,
    miss: 0,
  };

  register(result: JudgeResult, height: number) {
    this.hits[result] += 1;

    if (result === "miss") {
      this.combo = 0;
      return;
    }

    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.score += height;
  }
}
