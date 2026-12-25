/**
 * Manages moving vapor particles emitted by alembic machines,
 * flowing along conveyor lanes when aligned or leaking when misaligned.
 */
export class VaporParticleSystem {
  constructor() {
    this.particles = [];
    this.elixirs = [];
    this.spawnTimers = new Map();
    this.collectedCount = 0;
  }

  update(dt, lanes, windFactor = 1) {
    // Emit vapor particles from each active alembic
    for (const lane of lanes) {
      const alembic = lane.alembic;
      const momentum = alembic.momentum;

      if (!alembic.active || momentum <= 0.08) continue;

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

      if (p.aligned && p.x >= p.targetX) {
        this.condenseToElixir(p);
        this.particles.splice(i, 1);
        continue;
      }

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(p.life * 8 + p.phase) * 14 * dt;
      p.radius += p.growth * dt;
    }

    // Update condensed elixir fractions (continuous conveyor transport + collision)
    for (let i = this.elixirs.length - 1; i >= 0; i--) {
      const e = this.elixirs[i];
      e.life += dt;
      if (e.life >= e.maxLife) {
        this.elixirs.splice(i, 1);
        continue;
      }

      const lane = lanes[e.laneIndex];
      if (lane && windFactor > 0) {
        const nextX = e.x + e.vx * lane.direction * windFactor * dt;
        const minX = lane.conveyor.x + 12;
        const maxX = lane.collectionZone.x - 10;
        e.x = Math.max(minX, Math.min(maxX, nextX));
      }
    }
  }

  condenseToElixir(particle) {
    // Cap droplets per zone so it stays clean
    const sameLane = this.elixirs.filter((e) => e.laneIndex === particle.laneIndex);
    if (sameLane.length >= 6) return;

    this.elixirs.push({
      x: particle.conveyorStartX + 40,
      y: particle.zoneY + (Math.random() - 0.5) * 18,
      vx: 65,
      radius: 7,
      color: particle.color,
      laneIndex: particle.laneIndex,
      life: 0,
      maxLife: 16,
      phase: Math.random() * Math.PI * 2,
    });
  }

  collectNearby(x, y, radius = 32) {
    let collected = 0;
    this.lastCollectedLanes = [];
    for (let i = this.elixirs.length - 1; i >= 0; i--) {
      const e = this.elixirs[i];
      if (Math.hypot(e.x - x, e.y - y) <= radius + e.radius) {
        this.lastCollectedLanes.push(e.laneIndex);
        this.elixirs.splice(i, 1);
        this.collectedCount += 1;
        collected += 1;
      }
    }
    return collected;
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
        targetX: lane.conveyor.x + 120,
        conveyorStartX: lane.conveyor.x,
        zoneY: lane.collectionZone.y,
        laneIndex: lane.index,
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

    // Render condensed collectible elixir fractions
    ctx.globalAlpha = 1;
    for (const e of this.elixirs) {
      const pulse = 1 + 0.15 * Math.sin(e.life * 6 + e.phase);
      const r = e.radius * pulse;

      // Outer halo
      ctx.fillStyle = e.color;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r + 5, 0, Math.PI * 2);
      ctx.fill();

      // Solid elixir droplet
      ctx.globalAlpha = 1;
      ctx.fillStyle = e.color;
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
