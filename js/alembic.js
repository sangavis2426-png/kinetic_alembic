/**
 * Momentum-crank alembic machine with vapor processing components:
 * flywheel crank, condenser coil, vapor chamber, and pressure gauge.
 */
export class AlembicMachine {
  constructor(x, y, palette) {
    this.x = x;
    this.y = y;
    this.palette = palette;

    this.momentum = 0.25; // 0..1 kinetic charge
    this.crankAngle = 0;
    this.decayRate = 0.08; // momentum lost per second
    this.active = true; // player-controlled processing toggle

    // Vapor flow alignment (0 = right/spout, 1 = down, 2 = left, 3 = up)
    this.targetAlignment = 0;
    this.alignment = Math.floor(Math.random() * 3) + 1; // start misaligned

    // Rising vapor bubbles inside the bulb
    this.bubbles = Array.from({ length: 6 }, () => ({
      offsetX: (Math.random() - 0.5) * 28,
      progress: Math.random(),
      speed: 0.4 + Math.random() * 0.5,
      radius: 2 + Math.random() * 2.5,
    }));
  }

  get isAligned() {
    return this.alignment === this.targetAlignment;
  }

  rotateValve(step = 1) {
    this.alignment = (this.alignment + step + 4) % 4;
  }

  toggleActive() {
    this.active = !this.active;
  }

  crank(boost = 0.35) {
    this.active = true;
    this.momentum = Math.min(1, this.momentum + boost);
  }

  update(dt) {
    // Decay momentum faster when on standby
    const rate = this.active ? this.decayRate : this.decayRate * 2.5;
    this.momentum = Math.max(0, this.momentum - rate * dt);

    // Spin crank proportional to momentum when active
    const angularSpeed = this.active ? 0.6 + this.momentum * 7.5 : 0.1;
    this.crankAngle = (this.crankAngle + angularSpeed * dt) % (Math.PI * 2);

    // Animate vapor bubbles when active
    const vaporRate = 0.25 + this.momentum * 1.4;
    for (const b of this.bubbles) {
      b.progress += b.speed * vaporRate * dt;
      if (b.progress >= 1) {
        b.progress = 0;
        b.offsetX = (Math.random() - 0.5) * 26;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Brass base pedestal
    ctx.fillStyle = "#3b2f24";
    ctx.strokeStyle = "#d9aa63";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-44, 24, 88, 22, 5);
    ctx.fill();
    ctx.stroke();

    // Condenser coil on top of the bulb
    ctx.strokeStyle = this.momentum > 0.4 ? "#f59e0b" : "#b4834b";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const cy = -44 - i * 7;
      ctx.beginPath();
      ctx.ellipse(0, cy, 14 - i * 2, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing glass vapor chamber (bulb)
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = "rgba(226, 232, 240, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Liquid & vapor bubbles clipped inside bulb
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -4, 30, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = this.palette.liquid;
    ctx.beginPath();
    ctx.arc(0, -4, 28, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.closePath();
    ctx.fill();

    if (this.momentum > 0.08) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      for (const b of this.bubbles) {
        const bx = b.offsetX;
        const by = 16 - b.progress * 44;
        ctx.beginPath();
        ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Momentum-crank flywheel on the left side
    const crankX = -46;
    const crankY = -4;
    ctx.save();
    ctx.translate(crankX, crankY);
    ctx.rotate(this.crankAngle);

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#d9aa63";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crank spokes & handle
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 15);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(11, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Spout connecting to conveyor
    ctx.strokeStyle = this.isAligned ? "#34d399" : "#d9aa63";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(32, -8);
    ctx.lineTo(68, -8);
    ctx.lineTo(80, 0);
    ctx.stroke();

    // Alignment valve dial on the spout
    const valveX = 48;
    const valveY = -8;
    const valveAngle = this.alignment * (Math.PI / 2);

    ctx.save();
    ctx.translate(valveX, valveY);

    // Feedback ring (green = aligned, red/amber = misaligned)
    ctx.fillStyle = this.isAligned
      ? "rgba(52, 211, 153, 0.22)"
      : "rgba(248, 113, 113, 0.22)";
    ctx.strokeStyle = this.isAligned ? "#34d399" : "#f87171";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Directional nozzle pointer
    ctx.rotate(valveAngle);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.restore();

    // Vapor flow visual feedback
    if (this.momentum > 0.08) {
      if (this.isAligned) {
        // Steady vapor jet into the conveyor lane
        ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(60, -8);
        ctx.lineTo(86, 0);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Misaligned leak puff pointing along current valve direction
        const lx = valveX + Math.cos(valveAngle) * 24;
        const ly = valveY + Math.sin(valveAngle) * 24;
        ctx.strokeStyle = "rgba(248, 113, 113, 0.65)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(valveX + Math.cos(valveAngle) * 12, valveY + Math.sin(valveAngle) * 12);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Momentum gauge bar under pedestal
    const barW = 68;
    const barH = 6;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(-barW / 2, 50, barW, barH);
    ctx.fillStyle = this.palette.liquid;
    ctx.fillRect(-barW / 2, 50, barW * this.momentum, barH);

    // Label + alignment status
    ctx.fillStyle = this.isAligned ? "#34d399" : "#f87171";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `${this.palette.name.toUpperCase()} • ${this.isAligned ? "ALIGNED" : "MISALIGNED"}`,
      0,
      70
    );

    ctx.restore();
  }
}
