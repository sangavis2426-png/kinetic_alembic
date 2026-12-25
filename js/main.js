const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

let lastTime = 0;

function update(dt) {
  // Phase 1: Game state updates will be added in upcoming phases.
  void dt;
}

function render() {
  ctx.fillStyle = "#121722";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle background grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = 0; x <= LOGICAL_WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= LOGICAL_HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // Phase 1 status text
  ctx.fillStyle = "#e6e1d6";
  ctx.font = "600 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Kinetic Alembic", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = "400 18px system-ui, sans-serif";
  ctx.fillText(
    "Phase 1: HTML5 2D Canvas Environment Ready (1280x720)",
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2 + 20
  );
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
