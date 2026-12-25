import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";

/**
 * Renders the space-themed alchemical laboratory background
 * and ambient wind-powered kinetic sculpture elements.
 */
export class Background {
  constructor() {
    this.time = 0;

    // Pre-generate starfield
    this.stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * GAME_WIDTH,
      y: 56 + Math.random() * (GAME_HEIGHT - 56),
      radius: 0.6 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.6,
    }));

    // Ambient wind/aether streamlines
    this.windStreams = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * GAME_WIDTH,
      y: 110 + ((GAME_HEIGHT - 160) / 12) * i + (Math.random() * 20 - 10),
      length: 90 + Math.random() * 140,
      speed: 35 + Math.random() * 45,
      alpha: 0.05 + Math.random() * 0.08,
    }));
  }

  update(dt) {
    this.time += dt;

    for (const stream of this.windStreams) {
      stream.x += stream.speed * dt;
      if (stream.x - stream.length > GAME_WIDTH) {
        stream.x = -stream.length;
      }
    }
  }

  render(ctx) {
    this.drawSpaceBackdrop(ctx);
    this.drawNebula(ctx);
    this.drawStars(ctx);
    this.drawLabArchitecture(ctx);
    this.drawKineticSculptureAccents(ctx);
    this.drawWindStreams(ctx);
  }

  drawSpaceBackdrop(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    sky.addColorStop(0, "#070a12");
    sky.addColorStop(0.55, "#0e1526");
    sky.addColorStop(1, "#131c2e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  drawNebula(ctx) {
    // Cyan/teal cosmic glow
    const glow1 = ctx.createRadialGradient(
      GAME_WIDTH * 0.25,
      GAME_HEIGHT * 0.35,
      20,
      GAME_WIDTH * 0.25,
      GAME_HEIGHT * 0.35,
      360
    );
    glow1.addColorStop(0, "rgba(56, 189, 248, 0.10)");
    glow1.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Warm alchemical amber glow
    const glow2 = ctx.createRadialGradient(
      GAME_WIDTH * 0.78,
      GAME_HEIGHT * 0.65,
      20,
      GAME_WIDTH * 0.78,
      GAME_HEIGHT * 0.65,
      320
    );
    glow2.addColorStop(0, "rgba(245, 158, 11, 0.08)");
    glow2.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  drawStars(ctx) {
    for (const star of this.stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(this.time * star.speed + star.phase);
      ctx.fillStyle = `rgba(226, 232, 240, ${twinkle * 0.75})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLabArchitecture(ctx) {
    // Subtle blueprint grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.04)";
    ctx.lineWidth = 1;
    const gridSize = 40;

    for (let x = 0; x <= GAME_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 56);
      ctx.lineTo(x, GAME_HEIGHT);
      ctx.stroke();
    }

    for (let y = 56; y <= GAME_HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
      ctx.stroke();
    }

    // Brass-trimmed laboratory observation arch
    ctx.strokeStyle = "rgba(217, 170, 99, 0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT + 120, 620, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  drawKineticSculptureAccents(ctx) {
    // Background rotating brass astrolabe / wind-vane ring
    const cx = GAME_WIDTH * 0.5;
    const cy = GAME_HEIGHT * 0.54;
    const radius = 175;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.12);

    ctx.strokeStyle = "rgba(217, 170, 99, 0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner counter-rotating ring
    ctx.rotate(-this.time * 0.28);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.10)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius - 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4 cardinal kinetic vanes
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * (radius - 40), Math.sin(angle) * (radius - 40));
      ctx.lineTo(Math.cos(angle) * (radius + 10), Math.sin(angle) * (radius + 10));
      ctx.stroke();
    }

    ctx.restore();
  }

  drawWindStreams(ctx) {
    ctx.lineWidth = 1.5;
    for (const stream of this.windStreams) {
      const grad = ctx.createLinearGradient(
        stream.x - stream.length,
        stream.y,
        stream.x,
        stream.y
      );
      grad.addColorStop(0, "rgba(125, 211, 252, 0)");
      grad.addColorStop(0.5, `rgba(125, 211, 252, ${stream.alpha})`);
      grad.addColorStop(1, "rgba(125, 211, 252, 0)");

      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(stream.x - stream.length, stream.y);
      ctx.quadraticCurveTo(
        stream.x - stream.length * 0.5,
        stream.y + Math.sin(this.time * 1.5 + stream.y) * 6,
        stream.x,
        stream.y
      );
      ctx.stroke();
    }
  }
}
