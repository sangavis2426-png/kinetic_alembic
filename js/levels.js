import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";

export const LEVELS = [
  {
    id: 1,
    name: "Controlled Tutorial Room",
    targetElixirs: 8,
    dualTarget: false,
    reversalEvery: 3,
    windSpeed: 1.0,
    hint: "WASD: Move  •  Q: Align Valve  •  Space/E/Click: Crank  •  F: Standby (Cool Flask)",
  },
  {
    id: 2,
    name: "Dual-Target Processing Lab",
    targetElixirs: 14,
    dualTarget: true,
    reversalEvery: 2,
    windSpeed: 1.45,
    hint: "Split Conveyor Active  •  Reverses Every 2 Cranks  •  Faster Gusts & Stalls",
  },
];

/**
 * Renders the level banner / tutorial guidance strip along the bottom edge.
 */
export function drawTutorialBar(ctx, level) {
  ctx.save();
  const barH = 30;
  const y = GAME_HEIGHT - barH - 4;

  ctx.fillStyle = "rgba(10, 14, 24, 0.82)";
  ctx.fillRect(24, y, GAME_WIDTH - 48, barH);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.16)";
  ctx.lineWidth = 1;
  ctx.strokeRect(24, y, GAME_WIDTH - 48, barH);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`LVL ${level.id}: ${level.name.toUpperCase()}  |  ${level.hint}`, GAME_WIDTH / 2, y + barH / 2);

  ctx.restore();
}
