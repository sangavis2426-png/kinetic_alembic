export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

/**
 * Initializes the HTML5 2D canvas with crisp HiDPI scaling
 * and configures default rendering context settings.
 */
export function initCanvas(canvasId = "gameCanvas") {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    throw new Error(`Canvas element "#${canvasId}" not found.`);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D rendering context is not supported.");
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_WIDTH * dpr;
  canvas.height = GAME_HEIGHT * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  return { canvas, ctx, width: GAME_WIDTH, height: GAME_HEIGHT };
}
