/**
 * Represents an alchemical flask on a conveyor lane that interacts
 * with vapor condensation and tracks its temperature state.
 */
export class Flask {
  constructor(x, y, laneIndex, palette) {
    this.x = x;
    this.y = y;
    this.laneIndex = laneIndex;
    this.palette = palette;

    this.fill = 0.25; // 0..1 liquid fill level
    this.temperature = 25; // degrees C (ambient ~22)
  }

  get state() {
    if (this.temperature < 35) return "COLD";
    if (this.temperature <= 75) return "OPTIMAL";
    return "OVERHEATED";
  }

  get stateColor() {
    if (this.state === "COLD") return "#7dd3fc";
    if (this.state === "OPTIMAL") return "#34d399";
    return "#f87171";
  }

  update(dt, alembic) {
    if (alembic.isAligned && alembic.momentum > 0.1) {
      // Aligned vapor flow heats the flask and slowly fills it
      this.temperature = Math.min(100, this.temperature + (8 + alembic.momentum * 18) * dt);
      this.fill = Math.min(1, this.fill + alembic.momentum * 0.08 * dt);
    } else {
      // Ambient cooling when vapor flow is stopped or misaligned
      this.temperature = Math.max(22, this.temperature - 10 * dt);
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Subtle temperature state halo
    ctx.strokeStyle = this.stateColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(0, 4, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Flask body path
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(-7, -22);
      ctx.lineTo(7, -22);
      ctx.lineTo(7, -10);
      ctx.lineTo(18, 10);
      ctx.quadraticCurveTo(20, 18, 12, 20);
      ctx.lineTo(-12, 20);
      ctx.quadraticCurveTo(-20, 18, -18, 10);
      ctx.lineTo(-7, -10);
      ctx.closePath();
    };

    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    bodyPath();
    ctx.fill();

    // Dynamic liquid fill clipped to flask body
    ctx.save();
    bodyPath();
    ctx.clip();
    const liquidHeight = 32 * this.fill;
    ctx.fillStyle = this.palette.liquid;
    ctx.fillRect(-20, 20 - liquidHeight, 40, liquidHeight);
    ctx.restore();

    // Glass outline
    ctx.strokeStyle = "rgba(226, 232, 240, 0.8)";
    ctx.lineWidth = 2;
    bodyPath();
    ctx.stroke();

    // Cork stopper
    ctx.fillStyle = "#b4834b";
    ctx.fillRect(-6, -27, 12, 6);

    // Temperature badge below flask
    ctx.fillStyle = this.stateColor;
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(this.temperature)}°C • ${this.state}`, 0, 34);

    ctx.restore();
  }
}
