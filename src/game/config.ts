import Phaser from "phaser";

export const GAME_WIDTH = 760;
export const GAME_HEIGHT = 800;
export const PLAY_AREA_WIDTH = 480;
export const LEADERBOARD_PANEL_X = PLAY_AREA_WIDTH;
export const LEADERBOARD_PANEL_WIDTH = GAME_WIDTH - PLAY_AREA_WIDTH;

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#ffffff",
  parent: "app",
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
};
