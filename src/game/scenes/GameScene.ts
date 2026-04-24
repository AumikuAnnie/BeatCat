import Phaser from "phaser";
import { beatmap } from "../data/beatmap";
import { GAME_HEIGHT, PLAY_AREA_WIDTH } from "../config";
import { JUDGE_WINDOWS } from "../constants";
import { loadLeaderboard } from "../systems/LeaderboardSystem";
import { drawLeaderboardPanel } from "../ui/LeaderboardPanel";
import { judgeHit } from "../systems/JudgeSystem";
import { ScoreSystem } from "../systems/ScoreSystem";
import type { JudgeResult } from "../types";

const LEFT_X = 140;
const RIGHT_X = 340;
const FLOOR_Y = 640;
const CAT_SIZE = 26;
const START_ENERGY = 60;
const MAX_ENERGY = 100;
const GUIDE_TRAVEL_TIME = 1.6;
const GUIDE_LANE_TOP = 220;
const GUIDE_LANE_BOTTOM = FLOOR_Y - 120;
const MUSIC_KEY = "bossfight";

export class GameScene extends Phaser.Scene {
  private scoreSystem = new ScoreSystem();
  private currentNoteIndex = 0;
  private songStartTime = 0;
  private music?: Phaser.Sound.BaseSound;
  private energy = START_ENERGY;
  private onLeft = true;
  private gameEnded = false;
  private endedFromMusic = false;

  private cat!: Phaser.GameObjects.Rectangle;
  private leftEar!: Phaser.GameObjects.Rectangle;
  private rightEar!: Phaser.GameObjects.Rectangle;
  private tail!: Phaser.GameObjects.Rectangle;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private energyText!: Phaser.GameObjects.Text;
  private energyFill!: Phaser.GameObjects.Rectangle;
  private judgeText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private pulse!: Phaser.GameObjects.Rectangle;
  private guideLine!: Phaser.GameObjects.Rectangle;
  private guideZone!: Phaser.GameObjects.Rectangle;
  private guideText!: Phaser.GameObjects.Text;
  private guideMarkers: Phaser.GameObjects.Rectangle[] = [];

  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#ffffff");
    drawLeaderboardPanel(this);
    void loadLeaderboard().then((leaderboard) => {
      drawLeaderboardPanel(this, leaderboard);
    });
    this.scoreSystem = new ScoreSystem();
    this.currentNoteIndex = 0;
    this.energy = START_ENERGY;
    this.onLeft = true;
    this.gameEnded = false;
    this.endedFromMusic = false;

    this.drawStage();
    this.createCat();
    this.createHud();
    this.createGuideLane();
    this.registerInputs();
    this.startMusic();

    this.songStartTime = this.time.now / 1000;
    this.showJudge("READY", 0);
    this.refreshHud();
  }

  update() {
    if (this.gameEnded) {
      return;
    }

    const currentSongTime = this.getSongTime();
    const nextNote = beatmap.notes[this.currentNoteIndex];

    if (nextNote && currentSongTime - nextNote.time > JUDGE_WINDOWS.good) {
      this.resolveJudge("miss", 0, -12);
      this.currentNoteIndex += 1;
    }

    this.updateGuideMarkers(currentSongTime);

    if (!nextNote && !this.gameEnded) {
      this.finishGame();
    }
  }

  private drawStage() {
    this.add.rectangle(LEFT_X, FLOOR_Y - 150, 8, 320, 0x000000);
    this.add.rectangle(RIGHT_X, FLOOR_Y - 150, 8, 320, 0x000000);
    this.add.rectangle(PLAY_AREA_WIDTH / 2, FLOOR_Y + 4, 300, 4, 0x000000);

    for (let i = 0; i < 5; i += 1) {
      this.add.rectangle(PLAY_AREA_WIDTH / 2, FLOOR_Y - i * 70, 220 - i * 18, 1, 0xd0d0d0).setAlpha(0.6);
    }

    this.pulse = this.add.rectangle(PLAY_AREA_WIDTH / 2, FLOOR_Y - 60, 240, 120, 0x000000, 0.04);
  }

  private createCat() {
    this.cat = this.add.rectangle(LEFT_X, FLOOR_Y - CAT_SIZE / 2, CAT_SIZE, CAT_SIZE, 0x000000).setOrigin(0.5);
    this.leftEar = this.add.rectangle(LEFT_X - 8, FLOOR_Y - CAT_SIZE - 8, 8, 8, 0x000000).setOrigin(0.5);
    this.rightEar = this.add.rectangle(LEFT_X + 8, FLOOR_Y - CAT_SIZE - 8, 8, 8, 0x000000).setOrigin(0.5);
    this.tail = this.add.rectangle(LEFT_X - 16, FLOOR_Y - 8, 6, 18, 0x000000).setOrigin(0.5);
  }

  private createHud() {
    this.scoreText = this.add.text(24, 24, "Score 0000", {
      color: "#000000",
      fontFamily: "monospace",
      fontSize: "24px",
      fontStyle: "bold",
    });

    this.comboText = this.add
      .text(PLAY_AREA_WIDTH - 24, 24, "Combo 0", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "24px",
        fontStyle: "bold",
      })
      .setOrigin(1, 0);

    this.add.text(24, 70, "Energy", {
      color: "#000000",
      fontFamily: "monospace",
      fontSize: "18px",
    });

    this.add.rectangle(126, 82, 205, 18, 0x000000, 0.12).setOrigin(0, 0.5);
    this.energyFill = this.add.rectangle(126, 82, 205, 18, 0x000000).setOrigin(0, 0.5);

    this.energyText = this.add
      .text(PLAY_AREA_WIDTH - 24, 70, `${this.energy}`, {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "18px",
      })
      .setOrigin(1, 0);

    this.progressText = this.add
      .text(PLAY_AREA_WIDTH / 2, 110, `Beat 1/${beatmap.notes.length}`, {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "18px",
      })
      .setOrigin(0.5, 0);

    this.judgeText = this.add
      .text(PLAY_AREA_WIDTH / 2, 170, "", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "28px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, GAME_HEIGHT - 40, "点击 / SPACE 跟拍", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "16px",
      })
      .setOrigin(0.5);
  }

  private createGuideLane() {
    this.guideText = this.add
      .text(PLAY_AREA_WIDTH / 2, 196, "辅助线下落到判定区时点击", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "14px",
      })
      .setOrigin(0.5);

    this.add.rectangle(PLAY_AREA_WIDTH / 2, (GUIDE_LANE_TOP + GUIDE_LANE_BOTTOM) / 2, 2, GUIDE_LANE_BOTTOM - GUIDE_LANE_TOP, 0x000000, 0.14);

    this.guideZone = this.add.rectangle(PLAY_AREA_WIDTH / 2, GUIDE_LANE_BOTTOM, 128, 24, 0x000000, 0.14);
    this.guideLine = this.add.rectangle(PLAY_AREA_WIDTH / 2, GUIDE_LANE_BOTTOM, 180, 18, 0x000000, 0.85);
  }

  private registerInputs() {
    this.input.on("pointerdown", this.handleHit, this);
    this.input.keyboard?.on("keydown-SPACE", this.handleHit, this);
  }

  private startMusic() {
    this.music?.stop();
    this.music?.destroy();

    this.music = this.sound.add(MUSIC_KEY);
    this.music.once("complete", () => {
      this.endedFromMusic = true;
      if (!this.gameEnded) {
        this.finishGame();
      }
    });
    this.music.play({ seek: beatmap.audioOffset });
  }

  private handleHit() {
    if (this.gameEnded) {
      return;
    }

    const note = beatmap.notes[this.currentNoteIndex];
    if (!note) {
      return;
    }

    const judged = judgeHit(this.getSongTime() - note.time);
    this.resolveJudge(judged.result, judged.height, judged.energyDelta);
    this.currentNoteIndex += 1;
  }

  private resolveJudge(result: JudgeResult, height: number, energyDelta: number) {
    this.scoreSystem.register(result, height);
    this.energy = Phaser.Math.Clamp(this.energy + energyDelta, 0, MAX_ENERGY);

    this.showJudge(result.toUpperCase(), height);
    this.animatePulse(result);

    if (result === "miss") {
      this.shakeCat();
    } else {
      this.jumpCat(height);
    }

    this.refreshHud();

    if (this.energy <= 0) {
      this.finishGame();
    }
  }

  private jumpCat(height: number) {
    const targetX = this.onLeft ? RIGHT_X : LEFT_X;
    const bodyY = FLOOR_Y - CAT_SIZE / 2;
    const topY = bodyY - (50 + height);
    const tailOffset = this.onLeft ? 16 : -16;
    this.onLeft = !this.onLeft;

    this.tweens.killTweensOf([this.cat, this.leftEar, this.rightEar, this.tail]);

    this.animateJumpPart(this.cat, targetX, topY, bodyY);
    this.animateJumpPart(this.leftEar, targetX - 8, topY - CAT_SIZE / 2 - 8, bodyY - CAT_SIZE / 2 - 8);
    this.animateJumpPart(this.rightEar, targetX + 8, topY - CAT_SIZE / 2 - 8, bodyY - CAT_SIZE / 2 - 8);
    this.animateJumpPart(this.tail, targetX + tailOffset, topY + 6, bodyY + 6);
  }

  private animateJumpPart(
    object: Phaser.GameObjects.Rectangle,
    targetX: number,
    peakY: number,
    landY: number,
  ) {
    this.tweens.add({
      targets: object,
      x: targetX,
      y: peakY,
      duration: 130,
      ease: "Sine.Out",
      onComplete: () => {
        this.tweens.add({
          targets: object,
          x: targetX,
          y: landY,
          duration: 150,
          ease: "Sine.In",
        });
      },
    });
  }

  private shakeCat() {
    this.cameras.main.shake(120, 0.002);
    this.tweens.add({
      targets: [this.cat, this.leftEar, this.rightEar, this.tail],
      x: "+=8",
      duration: 40,
      yoyo: true,
      repeat: 2,
    });
  }

  private animatePulse(result: JudgeResult) {
    const alphaMap: Record<JudgeResult, number> = {
      perfect: 0.18,
      great: 0.12,
      good: 0.08,
      miss: 0.04,
    };

    this.pulse.setAlpha(alphaMap[result]);
    this.tweens.killTweensOf(this.pulse);
    this.tweens.add({
      targets: this.pulse,
      scaleX: 1.12,
      scaleY: 1.08,
      alpha: 0,
      duration: 180,
      onStart: () => {
        this.pulse.setScale(1);
      },
    });
  }

  private showJudge(label: string, height: number) {
    const suffix = height > 0 ? ` +${height}` : "";
    this.judgeText.setText(`${label}${suffix}`);
    this.judgeText.setAlpha(1);
    this.judgeText.setY(170);

    this.tweens.killTweensOf(this.judgeText);
    this.tweens.add({
      targets: this.judgeText,
      y: 150,
      alpha: 0,
      duration: 320,
      ease: "Quad.Out",
    });
  }

  private updateGuideMarkers(currentSongTime: number) {
    for (const marker of this.guideMarkers) {
      marker.destroy();
    }
    this.guideMarkers = [];

    for (let i = this.currentNoteIndex; i < beatmap.notes.length; i += 1) {
      const note = beatmap.notes[i];
      const delta = note.time - currentSongTime;

      if (delta < -JUDGE_WINDOWS.good) {
        continue;
      }

      if (delta > GUIDE_TRAVEL_TIME) {
        break;
      }

      const progress = 1 - delta / GUIDE_TRAVEL_TIME;
      const y = Phaser.Math.Linear(GUIDE_LANE_TOP, GUIDE_LANE_BOTTOM, progress);
      const alpha = Phaser.Math.Clamp(0.2 + progress * 0.8, 0.2, 1);
      const width = i === this.currentNoteIndex ? 112 : 72;
      const marker = this.add.rectangle(PLAY_AREA_WIDTH / 2, y, width, 18, 0x000000, alpha);
      this.guideMarkers.push(marker);
    }

    const nextNote = beatmap.notes[this.currentNoteIndex];
    if (!nextNote) {
      this.guideText.setText(this.endedFromMusic ? "歌曲结束" : "节拍完成");
      this.guideZone.setAlpha(0.1);
      return;
    }

    const timeUntilNext = nextNote.time - currentSongTime;
    if (timeUntilNext <= JUDGE_WINDOWS.perfect) {
      this.guideText.setText("现在点击");
      this.guideZone.setAlpha(0.3);
      this.guideLine.setAlpha(1);
      return;
    }

    this.guideText.setText(`下一拍 ${Math.max(0, timeUntilNext).toFixed(2)}s`);
    this.guideZone.setAlpha(timeUntilNext < 0.25 ? 0.24 : 0.14);
    this.guideLine.setAlpha(timeUntilNext < 0.25 ? 1 : 0.85);
  }

  private refreshHud() {
    this.scoreText.setText(`Score ${this.scoreSystem.score.toString().padStart(4, "0")}`);
    this.comboText.setText(`Combo ${this.scoreSystem.combo}`);
    this.energyText.setText(`${this.energy}`);
    this.energyFill.width = 205 * (this.energy / MAX_ENERGY);

    const displayedBeat = Math.min(this.currentNoteIndex + 1, beatmap.notes.length);
    this.progressText.setText(`Beat ${displayedBeat}/${beatmap.notes.length}`);
  }

  private getSongTime() {
    const seek = (this.music as Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound | undefined)?.seek;
    if (typeof seek === "number") {
      return Math.max(0, seek - beatmap.audioOffset + beatmap.leadIn);
    }

    return this.time.now / 1000 - this.songStartTime;
  }

  private finishGame() {
    if (this.gameEnded) {
      return;
    }

    this.gameEnded = true;
    this.music?.stop();
    this.input.off("pointerdown", this.handleHit, this);
    this.input.keyboard?.off("keydown-SPACE", this.handleHit, this);

    this.time.delayedCall(250, () => {
      this.scene.start("ResultScene", {
        score: this.scoreSystem.score,
        maxCombo: this.scoreSystem.maxCombo,
        hits: this.scoreSystem.hits,
      });
    });
  }
}
