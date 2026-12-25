const WIND_CYCLE = [
  { state: "NORMAL", factor: 1.0, duration: 7.0, color: "#7dd3fc" },
  { state: "GUST", factor: 1.8, duration: 4.0, color: "#34d399" },
  { state: "NORMAL", factor: 1.0, duration: 5.0, color: "#7dd3fc" },
  { state: "LOW WIND", factor: 0.0, duration: 3.5, color: "#f59e0b" },
];

/**
 * Manages wind gust cycles and temporary low-wind stalling periods
 * that affect conveyor movement speed.
 */
export class WindSystem {
  constructor() {
    this.phaseIndex = 0;
    this.elapsed = 0;
  }

  get current() {
    return WIND_CYCLE[this.phaseIndex];
  }

  get state() {
    return this.current.state;
  }

  get windFactor() {
    return this.current.factor;
  }

  get isStalled() {
    return this.current.factor === 0;
  }

  get color() {
    return this.current.color;
  }

  get timeRemaining() {
    return Math.max(0, this.current.duration - this.elapsed);
  }

  reset() {
    this.phaseIndex = 0;
    this.elapsed = 0;
  }

  update(dt, speedScale = 1.0) {
    this.elapsed += dt * speedScale;
    if (this.elapsed >= this.current.duration) {
      this.elapsed -= this.current.duration;
      this.phaseIndex = (this.phaseIndex + 1) % WIND_CYCLE.length;
    }
  }
}
