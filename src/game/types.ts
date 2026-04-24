export type JudgeResult = "perfect" | "great" | "good" | "miss";

export interface BeatNote {
  time: number;
}

export interface Beatmap {
  bpm: number;
  leadIn: number;
  audioOffset: number;
  notes: BeatNote[];
}

export interface JudgeData {
  result: JudgeResult;
  height: number;
  energyDelta: number;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  maxCombo: number;
  time: string;
}

export interface ResultSceneData {
  score: number;
  maxCombo: number;
  hits: Record<JudgeResult, number>;
  recorded?: boolean;
}
