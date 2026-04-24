import cors from "cors";
import express from "express";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface LeaderboardEntry {
  name: string;
  score: number;
  maxCombo: number;
  time: string;
}

const PORT = Number(process.env.PORT ?? 3001);
const MAX_LEADERBOARD_ENTRIES = 10;
const ANONYMOUS_NAME = "匿名用户";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
const leaderboardPath = path.join(dataDir, "leaderboard.json");

const app = express();
app.use(cors());
app.use(express.json({ limit: "16kb" }));

app.get("/api/leaderboard", async (_request, response) => {
  response.json(await loadLeaderboard());
});

app.post("/api/leaderboard", async (request, response) => {
  const score = Number(request.body?.score);
  const maxCombo = Number(request.body?.maxCombo);

  if (!Number.isFinite(score) || score < 0 || !Number.isFinite(maxCombo) || maxCombo < 0) {
    response.status(400).json({ error: "Invalid leaderboard entry" });
    return;
  }

  const name = sanitizeName(request.body?.name);
  const leaderboard = await loadLeaderboard();
  const updatedLeaderboard = sortLeaderboard([
    ...leaderboard,
    {
      name,
      score: Math.floor(score),
      maxCombo: Math.floor(maxCombo),
      time: new Date().toLocaleString(),
    },
  ]).slice(0, MAX_LEADERBOARD_ENTRIES);

  await saveLeaderboard(updatedLeaderboard);
  response.status(201).json(updatedLeaderboard);
});

app.delete("/api/leaderboard", async (_request, response) => {
  await saveLeaderboard([]);
  response.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Beatcat leaderboard server listening on http://localhost:${PORT}`);
});

async function loadLeaderboard() {
  await ensureDataFile();

  try {
    const rawLeaderboard = await fs.readFile(leaderboardPath, "utf8");
    const parsedLeaderboard = JSON.parse(rawLeaderboard);
    if (!Array.isArray(parsedLeaderboard)) {
      return [];
    }

    return sortLeaderboard(
      parsedLeaderboard.filter((entry): entry is LeaderboardEntry => (
        typeof entry.name === "string" &&
        typeof entry.score === "number" &&
        typeof entry.maxCombo === "number" &&
        typeof entry.time === "string"
      )),
    ).slice(0, MAX_LEADERBOARD_ENTRIES);
  } catch {
    return [];
  }
}

async function saveLeaderboard(leaderboard: LeaderboardEntry[]) {
  await ensureDataFile();
  await fs.writeFile(leaderboardPath, `${JSON.stringify(sortLeaderboard(leaderboard).slice(0, MAX_LEADERBOARD_ENTRIES), null, 2)}\n`);
}

async function ensureDataFile() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(leaderboardPath);
  } catch {
    await fs.writeFile(leaderboardPath, "[]\n");
  }
}

function sanitizeName(name: unknown) {
  if (typeof name !== "string") {
    return ANONYMOUS_NAME;
  }

  return name.trim().slice(0, 12) || ANONYMOUS_NAME;
}

function sortLeaderboard(leaderboard: LeaderboardEntry[]) {
  return [...leaderboard].sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo);
}
