import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { AlembicMachine } from "./alembic.js";
import { Flask } from "./flask.js";

export const PLAYFIELD = {
  x: 24,
  y: 76,
  width: GAME_WIDTH - 48,
  height: GAME_HEIGHT - 100,
};

export const LANE_COLORS = [
  { name: "Aether", liquid: "#38bdf8", glow: "rgba(56, 189, 248, 0.35)" },
  { name: "Ignis", liquid: "#f59e0b", glow: "rgba(245, 158, 11, 0.35)" },
  { name: "Vitae", liquid: "#34d399", glow: "rgba(52, 211, 153, 0.35)" },
];

/**
 * Defines and renders the main gameplay layout:
 * alembic machines, conveyor lanes, flasks, and collection zones.
 */
export class GameLayout {
  constructor() {
    this.time = 0;

    const laneCount = 3;
    const topMargin = PLAYFIELD.y + 85;
    const laneSpacing = 175;

    this.lanes = Array.from({ length: laneCount }, (_, i) => {
      const y = topMargin + i * laneSpacing;
      const palette = LANE_COLORS[i % LANE_COLORS.length];
      return {
        index: i,
        y,
        palette,
        direction: 1, // 1 = right/forward, -1 = left/reversed
        alembic: new AlembicMachine(PLAYFIELD.x + 95, y, palette),
        conveyor: {
          x: PLAYFIELD.x + 175,
          y: y - 22,
          width: PLAYFIELD.width - 375,
          height: 44,
        },
        collectionZone: {
          x: PLAYFIELD.x + PLAYFIELD.width - 110,
          y,
          radius: 42,
        },
      };
    });

    // Flask objects on each conveyor lane
    this.flasks = this.lanes.map(
      (lane, i) =>
        new Flask(lane.conveyor.x + 220 + i * 110, lane.y - 6, lane.index, lane.palette)
    );
  }

  update(dt, windFactor = 1) {
    this.time += dt * windFactor;
    for (const lane of this.lanes) {
      lane.alembic.update(dt);
    }
    for (const flask of this.flasks) {
      flask.update(dt, this.lanes[flask.laneIndex].alembic);
    }
  }

  render(ctx) {
    for (const lane of this.lanes) {
      this.drawConveyorLane(ctx, lane);
      lane.alembic.render(ctx);
      this.drawCollectionZone(ctx, lane.collectionZone, lane.palette);
    }

      for (const flask of this.flasks) {
        flask.render(ctx);
      }
    }

    drawAlembicMachine(ctx, pos, palette) {
      const { x, y } = pos;
      ctx.save();
      ctx.translate(x, y);

      // Brass base pedestal
      ctx.fillStyle = "#3b2f24";
      ctx.strokeStyle = "#d9aa63";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-42, 24, 84, 22, 5);
      ctx.fill();
      ctx.stroke();

      // Glowing glass bulb
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Liquid inside alembic
      ctx.fillStyle = palette.liquid;
      ctx.beginPath();
      ctx.arc(0, -4, 26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.closePath();
      ctx.fill();

      // Spout connecting to conveyor
      ctx.strokeStyle = "#d9aa63";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(32, -8);
      ctx.lineTo(68, -8);
      ctx.lineTo(80, 0);
      ctx.stroke();

      // Label
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(palette.name.toUpperCase(), 0, 62);

      ctx.restore();
    }

    drawConveyorLane(ctx, lane) {
      const { x, y, width, height } = lane.conveyor;

      // Track bed
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, 10);
      ctx.fill();
      ctx.stroke();

      // Animated kinetic belt chevrons
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, width - 4, height - 4, 8);
      ctx.clip();

      const spacing = 48;
      const rawOffset = (this.time * 45 * lane.direction) % spacing;
      const offset = rawOffset < 0 ? rawOffset + spacing : rawOffset;
      ctx.strokeStyle =
        lane.direction === 1
          ? "rgba(125, 211, 252, 0.16)"
          : "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = 2;

      for (let cx = x - spacing + offset; cx < x + width + spacing; cx += spacing) {
        ctx.beginPath();
        if (lane.direction === 1) {
          ctx.moveTo(cx, y + 8);
          ctx.lineTo(cx + 12, y + height / 2);
          ctx.lineTo(cx, y + height - 8);
        } else {
          ctx.moveTo(cx + 12, y + 8);
          ctx.lineTo(cx, y + height / 2);
          ctx.lineTo(cx + 12, y + height - 8);
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    drawFlask(ctx, x, y, palette) {
      ctx.save();
      ctx.translate(x, y);

      // Flask body
      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      ctx.strokeStyle = "rgba(226, 232, 240, 0.75)";
      ctx.lineWidth = 2;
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
      ctx.fill();
      ctx.stroke();

      // Colored alchemical liquid
      ctx.fillStyle = palette.liquid;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(12, 4);
      ctx.lineTo(16, 12);
      ctx.quadraticCurveTo(16, 17, 10, 17);
      ctx.lineTo(-10, 17);
      ctx.quadraticCurveTo(-16, 17, -16, 12);
      ctx.closePath();
      ctx.fill();

      // Cork stopper
      ctx.fillStyle = "#b4834b";
      ctx.fillRect(-6, -27, 12, 6);

      ctx.restore();
    }

    drawCollectionZone(ctx, zone, palette) {
      const { x, y, radius } = zone;
      ctx.save();
      ctx.translate(x, y);

      // Outer glow ring
      ctx.fillStyle = palette.glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
      ctx.fill();

      // Receptacle pad
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = palette.liquid;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner target ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, radius - 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("COLLECT", 0, 4);

      ctx.restore();
    }
  }
