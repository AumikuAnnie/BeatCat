import type { LeaderboardEntry, ResultSceneData } from "../types";

const API_BASE = "/api";

const MAX_LEADERBOARD_ENTRIES = 10;
export const ANONYMOUS_NAME = "匿名用户";

export async function loadLeaderboard() {
  try {
    const response = await fetch(`${API_BASE}/leaderboard`);
    if (!response.ok) {
      return [];
    }

    return normalizeLeaderboard(await response.json());
  } catch {
    return [];
  }
}

export function qualifiesForLeaderboard(leaderboard: LeaderboardEntry[], score: number) {
  return leaderboard.length < MAX_LEADERBOARD_ENTRIES || score > leaderboard[leaderboard.length - 1].score;
}

export async function addLeaderboardEntry(data: ResultSceneData, name: string) {
  try {
    const response = await fetch(`${API_BASE}/leaderboard`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim() || ANONYMOUS_NAME,
        score: data.score,
        maxCombo: data.maxCombo,
      }),
    });

    if (!response.ok) {
      return loadLeaderboard();
    }

    return normalizeLeaderboard(await response.json());
  } catch {
    return loadLeaderboard();
  }
}

function normalizeLeaderboard(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((entry): entry is LeaderboardEntry => (
      typeof entry.name === "string" &&
      typeof entry.score === "number" &&
      typeof entry.maxCombo === "number" &&
      typeof entry.time === "string"
    ))
    .sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo)
    .slice(0, MAX_LEADERBOARD_ENTRIES);
}
