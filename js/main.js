import { initCanvas, GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { Background } from "./background.js";
import { GameLayout, PLAYFIELD } from "./layout.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { VaporParticleSystem } from "./particles.js";

const { canvas, ctx } = initCanvas("gameCanvas");
const background = new Background();
const layout = new GameLayout();
const input = new InputManager(canvas);
const player = new Player(PLAYFIELD.x + 220, PLAYFIELD.y + PLAYFIELD.height / 2);
const particles = new VaporParticleSystem();

let selectedLane = 0;
let lastActivatedText = "Crank: Space/E/Click | Align: Q";
let lastTime = 0;

function update(dt) {
  background.update(dt);
  layout.update(dt);
  particles.update(dt, layout.lanes);

  const activatedLane = player.update(dt, input, layout.lanes);
  const gathered = particles.collectNearby(player.x, player.y, player.radius + 14);
  if (gathered > 0) {
    lastActivatedText = `Collected ${gathered} Elixir (Total: ${particles.collectedCount})`;
  }
  if (activatedLane) {
    activatedLane.alembic.crank();
    selectedLane = activatedLane.index;
    lastActivatedText = `Cranked ${activatedLane.palette.name} (${Math.round(
      activatedLane.alembic.momentum * 100
    )}%)`;
  }

  // Rotate vapor alignment valve on the nearest alembic with Q
  if (player.nearestAlembic && input.wasKeyPressed("KeyQ")) {
    const lane = player.nearestAlembic;
    lane.alembic.rotateValve(1);
    selectedLane = lane.index;
    const state = lane.alembic.isAligned ? "ALIGNED" : "MISALIGNED";
    lastActivatedText = `${lane.palette.name} Valve: ${state}`;
  }

  if (input.wasKeyPressed("Digit1")) selectedLane = 0;
  if (input.wasKeyPressed("Digit2")) selectedLane = 1;
  if (input.wasKeyPressed("Digit3")) selectedLane = 2;

  input.endFrame();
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
  ctx.fillText(
    `Elixirs: ${particles.collectedCount}  |  ${lastActivatedText}  |  Phase 11: Flask Management`,
    GAME_WIDTH - 24,
    28
  );

  // Playfield border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 76, GAME_WIDTH - 48, GAME_HEIGHT - 100);
}

function drawInputFeedback() {
  const activeLane = layout.lanes[selectedLane];
  if (activeLane) {
    ctx.strokeStyle = activeLane.palette.liquid;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(
      activeLane.conveyor.x - 6,
      activeLane.conveyor.y - 8,
      activeLane.conveyor.width + 12,
      activeLane.conveyor.height + 16
    );
    ctx.setLineDash([]);
  }

  if (input.mouse.inside) {
    ctx.strokeStyle = input.mouse.isDown ? "#f59e0b" : "rgba(125, 211, 252, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(input.mouse.x, input.mouse.y, input.mouse.isDown ? 10 : 14, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function render() {
  background.render(ctx);
  layout.render(ctx);
  particles.render(ctx);
  player.render(ctx);
  drawInputFeedback();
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
