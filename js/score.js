/**
 * Tracks score, purity percentage, and level progress
 * based on successfully isolated pure elixirs.
 */
export class ScoreSystem {
  constructor(targetElixirs = 10) {
    this.targetElixirs = targetElixirs;
    this.reset();
  }

  reset() {
    this.score = 0;
    this.purity = 100;
    this.collected = 0;
  }

  get progress() {
    return Math.min(1, this.collected / this.targetElixirs);
  }

  get isComplete() {
    return this.collected >= this.targetElixirs;
  }

  recordCollection(count = 1, isOptimal = false) {
    this.collected += count;
    const basePoints = isOptimal ? 150 : 100;
    this.score += basePoints * count;
    if (isOptimal) {
      this.purity = Math.min(100, this.purity + 2 * count);
    }
  }

  applyHeatPenalty(dt) {
    this.purity = Math.max(0, this.purity - 4 * dt);
  }

  renderHUD(ctx, x, y) {
    ctx.save();

    // Score
    ctx.fillStyle = "#e6e1d6";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`SCORE ${this.score}`, x, y);

    // Purity
    const purityColor =
      this.purity >= 80 ? "#34d399" : this.purity >= 50 ? "#f59e0b" : "#f87171";
    ctx.fillStyle = purityColor;
    ctx.fillText(`PURITY ${Math.round(this.purity)}%`, x + 115, y);

    // Progress bar
    const barX = x + 235;
    const barW = 110;
    const barH = 10;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1;
    ctx.fillRect(barX, y - barH / 2, barW, barH);
    ctx.strokeRect(barX, y - barH / 2, barW, barH);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(barX, y - barH / 2, barW * this.progress, barH);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText(`${this.collected}/${this.targetElixirs}`, barX + barW + 10, y);

    ctx.restore();
  }
}
