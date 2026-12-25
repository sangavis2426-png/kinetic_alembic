/**
 * Manages moving vapor particles emitted by alembic machines,
 * flowing along conveyor lanes when aligned or leaking when misaligned.
 */
export class VaporParticleSystem {
  constructor() {
    this.particles = [];
    this.spawnTimers = new Map();
  }

  update(dt, lanes) {
    // Emit vapor particles from each active alembic
    for (const lane of lanes) {
      const alembic = lane.alembic;
      const momentum = alembic.momentum;

      if (momentum <= 0.08) continue;

      const prev = this.spawnTimers.get(lane.index) || 0;
      const interval = Math.max(0.04, 0.22 - momentum * 0.16);
      const next = prev + dt;

      if (next >= interval) {
        this.spawnTimers.set(lane.index, next - interval);
        this.spawnParticle(lane);
      } else {
        this.spawnTimers.set(lane.index, next);
      }
    }

    // Update existing particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;

      if (p.life >= p.maxLife || p.x >= p.targetX) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(p.life * 8 + p.phase) * 14 * dt;
      p.radius += p.growth * dt;
    }
  }

  spawnParticle(lane) {
    const alembic = lane.alembic;
    const valveX = alembic.x + 48;
    const valveY = alembic.y - 8;

    if (alembic.isAligned) {
      // Flow smoothly through the conveyor lane toward the collection zone
      const speed = 130 + alembic.momentum * 180;
      this.particles.push({
        x: valveX + 18,
        y: valveY + (Math.random() - 0.5) * 12,
        vx: speed,
        vy: (Math.random() - 0.5) * 10,
        radius: 3 + Math.random() * 3,
        growth: 2.5,
        life: 0,
        maxLife: 4.5,
        targetX: lane.collectionZone.x - 16,
        color: lane.palette.liquid,
        phase: Math.random() * Math.PI * 2,
        aligned: true,
      });
    } else {
      // Leak outward along the misaligned valve angle
      const angle = alembic.alignment * (Math.PI / 2) + (Math.random() - 0.5) * 0.45;
      const speed = 55 + alembic.momentum * 75;
      this.particles.push({
        x: valveX + Math.cos(angle) * 12,
        y: valveY + Math.sin(angle) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 2.5,
        growth: 6,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.35,
        targetX: Infinity,
        color: "#f87171",
        phase: Math.random() * Math.PI * 2,
        aligned: false,
      });
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const progress = p.life / p.maxLife;
      const alpha = p.aligned ? (1 - progress * 0.7) * 0.65 : (1 - progress) * 0.6;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
