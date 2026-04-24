import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.audio("bossfight", "audio/Bossfight.mp3");
  }

  create() {
    this.scene.start("MenuScene");
  }
}
