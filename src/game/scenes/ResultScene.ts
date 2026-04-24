import Phaser from "phaser";
import { PLAY_AREA_WIDTH } from "../config";
import { addLeaderboardEntry, ANONYMOUS_NAME, loadLeaderboard, qualifiesForLeaderboard } from "../systems/LeaderboardSystem";
import { drawLeaderboardPanel } from "../ui/LeaderboardPanel";
import type { ResultSceneData } from "../types";

export class ResultScene extends Phaser.Scene {
  private pendingData?: ResultSceneData;
  private nameEntryObjects: Phaser.GameObjects.GameObject[] = [];
  private retryVisible = false;
  private nameInput?: HTMLInputElement;

  constructor() {
    super("ResultScene");
  }

  create(data: ResultSceneData) {
    this.cameras.main.setBackgroundColor("#ffffff");
    drawLeaderboardPanel(this);
    this.drawResult(data);

    void this.loadResultLeaderboard(data);
  }

  private async loadResultLeaderboard(data: ResultSceneData) {
    const leaderboard = await loadLeaderboard();
    drawLeaderboardPanel(this, leaderboard);

    const shouldRecord = !data.recorded && data.score > 0 && qualifiesForLeaderboard(leaderboard, data.score);
    this.pendingData = shouldRecord ? data : undefined;

    if (shouldRecord) {
      this.drawNameEntry();
      return;
    }

    this.drawRetryButton(700);
    this.registerSpaceRetry();
  }

  private drawResult(data: ResultSceneData) {
    this.add
      .text(PLAY_AREA_WIDTH / 2, 95, "GAME OVER", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "34px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, 155, `Final Score ${data.score}`, {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "26px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(PLAY_AREA_WIDTH / 2, 195, `Max Combo ${data.maxCombo}`, {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "20px",
      })
      .setOrigin(0.5);

    const stats = [
      `Perfect  ${data.hits.perfect}`,
      `Great    ${data.hits.great}`,
      `Good     ${data.hits.good}`,
      `Miss     ${data.hits.miss}`,
    ].join("\n");

    this.add
      .text(PLAY_AREA_WIDTH / 2, 305, stats, {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "22px",
        align: "left",
        lineSpacing: 10,
      })
      .setOrigin(0.5);
  }

  private drawNameEntry() {
    const title = this.add
      .text(PLAY_AREA_WIDTH / 2, 455, "恭喜上榜！请输入名称", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "20px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.nameEntryObjects.push(title);

    this.nameInput = document.createElement("input");
    this.nameInput.type = "text";
    this.nameInput.maxLength = 12;
    this.nameInput.placeholder = ANONYMOUS_NAME;
    this.nameInput.style.position = "absolute";
    this.nameInput.style.left = "50%";
    this.nameInput.style.top = "50%";
    this.nameInput.style.transform = "translate(-250px, 100px)";
    this.nameInput.style.width = "220px";
    this.nameInput.style.height = "34px";
    this.nameInput.style.border = "2px solid #000";
    this.nameInput.style.background = "#fff";
    this.nameInput.style.color = "#000";
    this.nameInput.style.fontFamily = "monospace";
    this.nameInput.style.fontSize = "18px";
    this.nameInput.style.padding = "0 8px";
    document.body.appendChild(this.nameInput);
    this.nameInput.focus();

    const confirmButton = this.add
      .rectangle(PLAY_AREA_WIDTH / 2 - 78, 570, 120, 48, 0x000000)
      .setInteractive({ useHandCursor: true });

    const confirmText = this.add
      .text(PLAY_AREA_WIDTH / 2 - 78, 570, "确定", {
        color: "#ffffff",
        fontFamily: "monospace",
        fontSize: "24px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const cancelButton = this.add
      .rectangle(PLAY_AREA_WIDTH / 2 + 78, 570, 120, 48, 0xffffff)
      .setStrokeStyle(2, 0x000000)
      .setInteractive({ useHandCursor: true });

    const cancelText = this.add
      .text(PLAY_AREA_WIDTH / 2 + 78, 570, "取消", {
        color: "#000000",
        fontFamily: "monospace",
        fontSize: "24px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.nameEntryObjects.push(confirmButton, confirmText, cancelButton, cancelText);

    confirmButton.on("pointerdown", () => {
      void this.submitLeaderboardName(this.nameInput?.value ?? ANONYMOUS_NAME);
    });

    cancelButton.on("pointerdown", () => {
      void this.submitLeaderboardName(ANONYMOUS_NAME);
    });

    this.nameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        void this.submitLeaderboardName(this.nameInput?.value ?? ANONYMOUS_NAME);
      }
    });
  }

  private async submitLeaderboardName(name: string) {
    if (!this.pendingData) {
      return;
    }

    const recordedData = { ...this.pendingData, recorded: true };
    await addLeaderboardEntry(this.pendingData, name);
    this.pendingData = undefined;
    this.clearNameEntry();
    this.retryVisible = false;
    this.scene.restart(recordedData);
  }

  private clearNameEntry() {
    for (const object of this.nameEntryObjects) {
      object.destroy();
    }
    this.nameEntryObjects = [];
    this.nameInput?.remove();
    this.nameInput = undefined;
  }

  private drawRetryButton(y: number) {
    if (this.retryVisible) {
      return;
    }

    this.retryVisible = true;
    const retryButton = this.add
      .rectangle(PLAY_AREA_WIDTH / 2, y, 180, 52, 0x000000)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(PLAY_AREA_WIDTH / 2, y, "RETRY", {
        color: "#ffffff",
        fontFamily: "monospace",
        fontSize: "24px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    retryButton.on("pointerdown", () => {
      this.clearNameEntry();
      this.scene.start("GameScene");
    });
  }

  private registerSpaceRetry() {
    this.input.keyboard?.once("keydown-SPACE", () => {
      this.clearNameEntry();
      this.scene.start("GameScene");
    });
  }

  shutdown() {
    this.clearNameEntry();
  }
}
