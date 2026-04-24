import Phaser from "phaser";
import { PLAY_AREA_WIDTH } from "../config";
import { loadLeaderboard } from "../systems/LeaderboardSystem";
import { drawLeaderboardPanel } from "../ui/LeaderboardPanel";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#ffffff");
    drawLeaderboardPanel(this);
    void loadLeaderboard().then((leaderboard) => {
      drawLeaderboardPanel(this, leaderboard);
    });

    const title = this.add
      .text(PLAY_AREA_WIDTH / 2, 180, "BEATCAT", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "42px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, 250, "黑白像素节奏跳跃", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "20px",
      })
      .setOrigin(0.5);

    this.add.rectangle(PLAY_AREA_WIDTH / 2 - 110, 470, 6, 320, 0x000000).setOrigin(0.5, 1);
    this.add.rectangle(PLAY_AREA_WIDTH / 2 + 110, 470, 6, 320, 0x000000).setOrigin(0.5, 1);
    this.add.rectangle(PLAY_AREA_WIDTH / 2 - 110, 330, 28, 28, 0x000000).setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, 600, "点击屏幕或按 SPACE 开始", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "20px",
      })
      .setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, 650, "Score = 累计跳跃高度", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "16px",
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      alpha: 0.65,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    this.input.once("pointerdown", this.startGame, this);
    this.input.keyboard?.once("keydown-SPACE", this.startGame, this);
  }

  private startGame() {
    this.scene.start("GameScene");
  }
}
