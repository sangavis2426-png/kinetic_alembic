import { GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";

/**
 * Manages keyboard and mouse input, mapping pointer coordinates
 * into logical 1280x720 canvas space.
 */
export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;

    this.mouse = {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2,
      isDown: false,
      justPressed: false,
      justReleased: false,
      inside: false,
    };

    this.keys = new Set();
    this.justPressedKeys = new Set();

    this.bindEvents();
  }

  bindEvents() {
    this.canvas.addEventListener("mousemove", (e) => {
      this.updateMousePosition(e);
      this.mouse.inside = true;
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) {
        this.updateMousePosition(e);
        this.mouse.isDown = true;
        this.mouse.justPressed = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0 && this.mouse.isDown) {
        this.mouse.isDown = false;
        this.mouse.justReleased = true;
      }
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.mouse.inside = false;
    });

    window.addEventListener("keydown", (e) => {
      if (!this.keys.has(e.code)) {
        this.justPressedKeys.add(e.code);
      }
      this.keys.add(e.code);

      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
  }

  updateMousePosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_WIDTH / rect.width;
    const scaleY = GAME_HEIGHT / rect.height;
    this.mouse.x = (e.clientX - rect.left) * scaleX;
    this.mouse.y = (e.clientY - rect.top) * scaleY;
  }

  isKeyDown(code) {
    return this.keys.has(code);
  }

  wasKeyPressed(code) {
    return this.justPressedKeys.has(code);
  }

  endFrame() {
    this.mouse.justPressed = false;
    this.mouse.justReleased = false;
    this.justPressedKeys.clear();
  }
}
