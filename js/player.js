import { PLAYFIELD } from "./layout.js";

/**
 * Represents the player-controlled alchemical operator/drone
 * with smooth movement and alembic mechanism interaction.
 */
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.maxSpeed = 380;
    this.accel = 2400;
    this.friction = 12;

    this.interactRadius = 85;
    this.nearestAlembic = null;
    this.pulseTimer = 0;
  }

  update(dt, input, lanes) {
    // Gather directional input
    let ix = 0;
    let iy = 0;
    if (input.isKeyDown("KeyA") || input.isKeyDown("ArrowLeft")) ix -= 1;
    if (input.isKeyDown("KeyD") || input.isKeyDown("ArrowRight")) ix += 1;
    if (input.isKeyDown("KeyW") || input.isKeyDown("ArrowUp")) iy -= 1;
    if (input.isKeyDown("KeyS") || input.isKeyDown("ArrowDown")) iy += 1;

    // Normalize diagonal movement
    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    // Smooth acceleration and damping
    this.vx += ix * this.accel * dt;
    this.vy += iy * this.accel * dt;

    const damp = Math.exp(-this.friction * dt);
    if (ix === 0) this.vx *= damp;
    if (iy === 0) this.vy *= damp;

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      this.vx = (this.vx / speed) * this.maxSpeed;
      this.vy = (this.vy / speed) * this.maxSpeed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Constrain to playfield
    const pad = this.radius + 6;
    this.x = Math.max(PLAYFIELD.x + pad, Math.min(PLAYFIELD.x + PLAYFIELD.width - pad, this.x));
    this.y = Math.max(PLAYFIELD.y + pad, Math.min(PLAYFIELD.y + PLAYFIELD.height - pad, this.y));

    // Find nearest alembic within interaction range
    this.nearestAlembic = null;
    let bestDist = this.interactRadius;
    for (const lane of lanes) {
      const dx = lane.alembic.x - this.x;
      const dy = lane.alembic.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= bestDist) {
        bestDist = dist;
        this.nearestAlembic = lane;
      }
    }

    // Trigger alembic interaction on Space, E, or mouse click
    if (
      this.nearestAlembic &&
      (input.wasKeyPressed("Space") || input.wasKeyPressed("KeyE") || input.mouse.justPressed)
    ) {
      this.pulseTimer = 0.35;
      return this.nearestAlembic;
    }

    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }

    return null;
  }

  render(ctx) {
    // Highlight nearest alembic if in range
    if (this.nearestAlembic) {
      const { x, y } = this.nearestAlembic.alembic;
      ctx.save();
      ctx.strokeStyle = this.nearestAlembic.palette.liquid;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(x, y - 4, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Interaction pulse wave
    if (this.pulseTimer > 0) {
      const progress = 1 - this.pulseTimer / 0.35;
      ctx.strokeStyle = `rgba(125, 211, 252, ${1 - progress})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + progress * 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Player drone body
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer brass ring
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#d9aa63";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner glowing aether core
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
