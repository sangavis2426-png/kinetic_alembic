import { initCanvas, GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { Background } from "./background.js";
import { GameLayout } from "./layout.js";

const { ctx } = initCanvas("gameCanvas");
const background = new Background();
const layout = new GameLayout();

let lastTime = 0;

function update(dt) {
  background.update(dt);
  layout.update(dt);
}

function drawBackground() {
  // Base fill
  ctx.fillStyle = "#101520";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle radial vignette
  const gradient = ctx.createRadialGradient(
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2,
    120,
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2,
    GAME_WIDTH * 0.65
  );
  gradient.addColorStop(0, "rgba(32, 45, 70, 0.25)");
  gradient.addColorStop(1, "rgba(8, 11, 18, 0.65)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle lab grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = 0; x <= GAME_WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= GAME_HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
}

function drawBasicGameScreen() {
  // Top HUD bar
  ctx.fillStyle = "rgba(15, 20, 32, 0.85)";
  ctx.fillRect(0, 0, GAME_WIDTH, 56);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(GAME_WIDTH, 56);
  ctx.stroke();

  // Title in HUD
  ctx.fillStyle = "#e6e1d6";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("KINETIC ALEMBIC", 24, 28);

  // HUD status placeholders
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 15px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Level 1  |  Phase 4: Main Game Layout", GAME_WIDTH - 24, 28);

  // Playfield border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 76, GAME_WIDTH - 48, GAME_HEIGHT - 100);
}

function render() {
  background.render(ctx);
  layout.render(ctx);
  drawBasicGameScreen();
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
