import Phaser from "phaser";
import { GAME_HEIGHT, LEADERBOARD_PANEL_WIDTH, LEADERBOARD_PANEL_X } from "../config";
import type { LeaderboardEntry } from "../types";

const PANEL_TOP = 96;
const PANEL_BOTTOM = GAME_HEIGHT - 32;
const CONTENT_X = LEADERBOARD_PANEL_X + 18;
const ENTRY_HEIGHT = 82;

export function drawLeaderboardPanel(scene: Phaser.Scene, entries?: LeaderboardEntry[]) {
  const panelCenterX = LEADERBOARD_PANEL_X + LEADERBOARD_PANEL_WIDTH / 2;

  scene.add.rectangle(LEADERBOARD_PANEL_X, 0, LEADERBOARD_PANEL_WIDTH, GAME_HEIGHT, 0xffffff).setOrigin(0, 0);
  scene.add.rectangle(LEADERBOARD_PANEL_X, 0, 2, GAME_HEIGHT, 0x000000).setOrigin(0, 0);
  scene.add.rectangle(panelCenterX, GAME_HEIGHT / 2, LEADERBOARD_PANEL_WIDTH - 24, GAME_HEIGHT - 60, 0x000000, 0.04);
  scene.add
    .text(panelCenterX, 56, "TOP 10", {
      color: "#000000",
      fontFamily: "monospace",
      fontSize: "26px",
      fontStyle: "bold",
    })
    .setOrigin(0.5);

  const container = scene.add.container(0, 0);
  if (entries) {
    if (entries.length > 0) {
      entries.forEach((entry, index) => {
        const y = PANEL_TOP + index * ENTRY_HEIGHT;
        container.add(scene.add.text(CONTENT_X, y, `${index + 1}. ${entry.name.slice(0, 12)}`, {
          color: "#000000",
          fontFamily: "monospace",
          fontSize: "14px",
          fontStyle: "bold",
        }));
        container.add(scene.add.text(CONTENT_X, y + 20, `Score ${entry.score}`, rowStyle));
        container.add(scene.add.text(CONTENT_X, y + 38, `MAXcombo ${entry.maxCombo}`, rowStyle));
        container.add(scene.add.text(CONTENT_X, y + 56, entry.time, rowStyle));
      });
    } else {
      container.add(scene.add.text(CONTENT_X, PANEL_TOP, "暂无记录", rowStyle));
    }
  } else {
    container.add(scene.add.text(CONTENT_X, PANEL_TOP, "加载中...", rowStyle));
  }

  const maskShape = scene.make.graphics({ x: 0, y: 0 });
  maskShape.fillStyle(0xffffff);
  maskShape.fillRect(LEADERBOARD_PANEL_X + 8, PANEL_TOP, LEADERBOARD_PANEL_WIDTH - 16, PANEL_BOTTOM - PANEL_TOP);
  container.setMask(maskShape.createGeometryMask());

  const contentHeight = entries && entries.length > 0 ? entries.length * ENTRY_HEIGHT : 0;
  const maxScroll = Math.max(0, contentHeight - (PANEL_BOTTOM - PANEL_TOP));
  if (maxScroll <= 0) {
    return;
  }

  let scrollY = 0;
  let dragging = false;
  let dragStartY = 0;
  let dragStartScroll = 0;

  const applyScroll = (nextScrollY: number) => {
    scrollY = Phaser.Math.Clamp(nextScrollY, 0, maxScroll);
    container.setY(-scrollY);
  };

  const hitPanel = (pointer: Phaser.Input.Pointer) => (
    pointer.x >= LEADERBOARD_PANEL_X &&
    pointer.x <= LEADERBOARD_PANEL_X + LEADERBOARD_PANEL_WIDTH &&
    pointer.y >= PANEL_TOP &&
    pointer.y <= PANEL_BOTTOM
  );

  scene.input.on("wheel", (pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _deltaX: number, deltaY: number) => {
    if (hitPanel(pointer)) {
      applyScroll(scrollY + deltaY * 0.5);
    }
  });

  scene.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
    if (!hitPanel(pointer)) {
      return;
    }

    dragging = true;
    dragStartY = pointer.y;
    dragStartScroll = scrollY;
  });

  scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
    if (dragging) {
      applyScroll(dragStartScroll + dragStartY - pointer.y);
    }
  });

  scene.input.on("pointerup", () => {
    dragging = false;
  });

  scene.add
    .text(panelCenterX, GAME_HEIGHT - 18, "滚轮 / 拖动查看更多", {
      color: "#000000",
      fontFamily: "monospace",
      fontSize: "12px",
    })
    .setOrigin(0.5);
}

const rowStyle: Phaser.Types.GameObjects.Text.TextStyle = {
  color: "#000000",
  fontFamily: "monospace",
  fontSize: "12px",
};
