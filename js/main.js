import { initCanvas, GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { Background } from "./background.js";
import { GameLayout, PLAYFIELD } from "./layout.js";
import { InputManager } from "./input.js";
import { Player } from "./player.js";
import { VaporParticleSystem } from "./particles.js";
import { WindSystem } from "./wind.js";
import { ScoreSystem } from "./score.js";
import { LEVELS, drawTutorialBar } from "./levels.js";

const { canvas, ctx } = initCanvas("gameCanvas");
const background = new Background();
const layout = new GameLayout();
const input = new InputManager(canvas);
const player = new Player(PLAYFIELD.x + 220, PLAYFIELD.y + PLAYFIELD.height / 2);
const particles = new VaporParticleSystem();
const wind = new WindSystem();
let currentLevel = LEVELS[0];
const scoreSystem = new ScoreSystem(currentLevel.targetElixirs);
let levelComplete = false;

let selectedLane = 0;
let activationCount = 0;
let lastActivatedText = "Crank: Space/E/Click | Align: Q | Toggle: F";
let gameOver = false;
let failedLaneName = "";
let dualTargets = { 0: 0, 2: 0 };
const DUAL_TARGET_GOAL = 7;
let lastTime = 0;

function resetGame() {
  for (const lane of layout.lanes) {
    lane.direction = 1;
    lane.alembic.momentum = 0.25;
    lane.alembic.active = true;
    lane.alembic.alignment = (lane.index + 1) % 4;
  }
  for (const flask of layout.flasks) {
    flask.reset();
  }
  particles.particles.length = 0;
  particles.elixirs.length = 0;
  particles.collectedCount = 0;
  wind.reset();
  scoreSystem.reset();
  player.x = PLAYFIELD.x + 220;
  player.y = PLAYFIELD.y + PLAYFIELD.height / 2;
  player.vx = 0;
  player.vy = 0;
  activationCount = 0;
  dualTargets = { 0: 0, 2: 0 };
  gameOver = false;
  levelComplete = false;
  failedLaneName = "";
  lastActivatedText = "Crank: Space/E/Click | Align: Q | Toggle: F";
}

function loadLevel(levelIndex) {
  currentLevel = LEVELS[levelIndex] || LEVELS[0];
  scoreSystem.targetElixirs = currentLevel.targetElixirs;
  resetGame();
}

function update(dt) {
  if (levelComplete) {
    if (input.wasKeyPressed("KeyN") || input.wasKeyPressed("Enter")) {
      const nextIndex = (currentLevel.id) % LEVELS.length;
      loadLevel(nextIndex);
    } else if (input.wasKeyPressed("KeyR")) {
      resetGame();
    }
    input.endFrame();
    return;
  }

  if (gameOver) {
    if (
      input.wasKeyPressed("KeyR") ||
      input.wasKeyPressed("Enter") ||
      input.mouse.justPressed
    ) {
      resetGame();
    }
    input.endFrame();
    return;
  }

  background.update(dt);
  wind.update(dt, currentLevel.windSpeed);
  layout.update(dt, wind.windFactor);
  particles.update(dt, layout.lanes, wind.windFactor);

  // Check flask overheating & purity failure conditions
  if (scoreSystem.purity <= 0) {
    gameOver = true;
    failedLaneName = "Purity Depleted (Contamination)";
  }
  for (const flask of layout.flasks) {
    if (flask.state === "OVERHEATED") {
      scoreSystem.applyHeatPenalty(dt);
    }
    if (flask.failed) {
      gameOver = true;
      failedLaneName = flask.palette.name;
      break;
    }
  }

  const activatedLane = player.update(dt, input, layout.lanes);
  const gathered = particles.collectNearby(player.x, player.y, player.radius + 14);
  if (gathered > 0) {
    const anyOptimal = layout.flasks.some((f) => f.state === "OPTIMAL");
    scoreSystem.recordCollection(gathered, anyOptimal);
    if (currentLevel.dualTarget) {
      for (const idx of particles.lastCollectedLanes) {
        if (idx === 0 || idx === 2) dualTargets[idx] += 1;
      }
      lastActivatedText = `Targets A:${dualTargets[0]}/${DUAL_TARGET_GOAL} V:${dualTargets[2]}/${DUAL_TARGET_GOAL}`;
      if (dualTargets[0] >= DUAL_TARGET_GOAL && dualTargets[2] >= DUAL_TARGET_GOAL) {
        levelComplete = true;
      }
    } else {
      lastActivatedText = `+${gathered} Pure Elixir${anyOptimal ? " (Optimal Bonus!)" : ""}`;
      if (scoreSystem.isComplete) {
        levelComplete = true;
      }
    }
  }
  if (activatedLane) {
    activatedLane.alembic.crank();
    activationCount += 1;
    selectedLane = activatedLane.index;

    if (activationCount % currentLevel.reversalEvery === 0) {
      // Reverse adjacent conveyor lane directions based on level difficulty
      const adj = [activatedLane.index - 1, activatedLane.index + 1];
      for (const idx of adj) {
        if (layout.lanes[idx]) {
          layout.lanes[idx].direction *= -1;
        }
      }
      lastActivatedText = `Reversal! Adjacent lanes flipped (#${activationCount})`;
    } else {
      lastActivatedText = `Cranked ${activatedLane.palette.name} (#${activationCount})`;
    }
  }

  // Rotate vapor alignment valve on the nearest alembic with Q
  if (player.nearestAlembic && input.wasKeyPressed("KeyQ")) {
    const lane = player.nearestAlembic;
    lane.alembic.rotateValve(1);
    selectedLane = lane.index;
    const state = lane.alembic.isAligned ? "ALIGNED" : "MISALIGNED";
    lastActivatedText = `${lane.palette.name} Valve: ${state}`;
  }

  // Toggle processing operation on nearest alembic with F
  if (player.nearestAlembic && input.wasKeyPressed("KeyF")) {
    const lane = player.nearestAlembic;
    lane.alembic.toggleActive();
    selectedLane = lane.index;
    lastActivatedText = `${lane.palette.name}: ${
      lane.alembic.active ? "ACTIVE" : "STANDBY"
    }`;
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
  ctx.fillStyle = "rgba(15, 20, 32, 0.90)";
  ctx.fillRect(0, 0, GAME_WIDTH, 56);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(GAME_WIDTH, 56);
  ctx.stroke();

  // Title + Level indicator
  ctx.fillStyle = "#e6e1d6";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`KINETIC ALEMBIC`, 24, 28);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.fillText(`LVL ${currentLevel.id}`, 182, 28);

  // Score, purity, and progress indicators
  scoreSystem.renderHUD(ctx, 240, 28);

  // Peak flask temperature & activation count
  const peakTemp = Math.max(...layout.flasks.map((f) => f.temperature));
  const tempColor =
    peakTemp > 75 ? "#f87171" : peakTemp >= 35 ? "#34d399" : "#7dd3fc";

  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillStyle = tempColor;
  ctx.fillText(`TEMP ${Math.round(peakTemp)}°C`, GAME_WIDTH - 270, 28);

  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`CRANKS ${activationCount}`, GAME_WIDTH - 170, 28);

  ctx.fillStyle = wind.color;
  ctx.fillText(
    `${wind.state}${wind.isStalled ? " !" : ""}`,
    GAME_WIDTH - 24,
    28
  );

  // Event feedback banner just below the HUD bar
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(lastActivatedText, GAME_WIDTH / 2, 68);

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

function drawGameOverOverlay() {
  if (!gameOver) return;
  ctx.fillStyle = "rgba(7, 10, 18, 0.78)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "#f87171";
  ctx.font = "700 42px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("FLASK OVERHEATED", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 28);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "500 20px system-ui, sans-serif";
  ctx.fillText(
    `${failedLaneName} flask ruptured at 100°C  •  Elixirs Collected: ${particles.collectedCount}`,
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2 + 18
  );

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "500 16px system-ui, sans-serif";
  ctx.fillText("Press R to restart", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 58);
}

function drawLevelCompleteOverlay() {
  if (!levelComplete) return;
  ctx.fillStyle = "rgba(7, 10, 18, 0.78)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "#34d399";
  ctx.font = "700 42px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`LEVEL ${currentLevel.id} COMPLETE`, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 28);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "500 20px system-ui, sans-serif";
  ctx.fillText(
    `Score: ${scoreSystem.score}  •  Purity: ${Math.round(scoreSystem.purity)}%`,
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2 + 18
  );

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "500 16px system-ui, sans-serif";
  const nextPrompt =
    currentLevel.id < LEVELS.length
      ? "Press N / Enter for Level 2  •  Press R to replay"
      : "Press R to replay  •  Press N for Level 1";
  ctx.fillText(nextPrompt, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 58);
}

function drawLevel2Details() {
  if (!currentLevel.dualTarget) return;
  const midLane = layout.lanes[1];
  const splitX = midLane.conveyor.x + midLane.conveyor.width * 0.52;

  ctx.save();
  // Split conveyor junction divider
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(splitX, midLane.conveyor.y - 12);
  ctx.lineTo(splitX + 42, layout.lanes[0].y + 18);
  ctx.moveTo(splitX, midLane.conveyor.y + midLane.conveyor.height + 12);
  ctx.lineTo(splitX + 42, layout.lanes[2].y - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "700 10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SPLIT JUNCTION", splitX, midLane.conveyor.y - 18);
  ctx.restore();
}

function render() {
  background.render(ctx);
  layout.render(ctx);
  drawLevel2Details();
  particles.render(ctx);
  player.render(ctx);
  drawInputFeedback();
  drawBasicGameScreen();
  drawTutorialBar(ctx, currentLevel);
  drawGameOverOverlay();
  drawLevelCompleteOverlay();
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
