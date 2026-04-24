import Phaser from "phaser";
import "./style.css";
import { gameConfig } from "./game/config";
import { BootScene } from "./game/scenes/BootScene";
import { MenuScene } from "./game/scenes/MenuScene";
import { GameScene } from "./game/scenes/GameScene";
import { ResultScene } from "./game/scenes/ResultScene";

new Phaser.Game({
  ...gameConfig,
  scene: [BootScene, MenuScene, GameScene, ResultScene],
});
