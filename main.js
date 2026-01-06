// Octopus Game - Canvas implementation
// Uses requestAnimationFrame and simple OOP to manage entities.

class Octopus {
  constructor(canvas) {
    this.canvas = canvas;
    this.reset();
    this.name = "Octo";
    this.keys = {};
    this.hitTimer = 0;
    this.shakeTimer = 0;
    window.addEventListener("keydown", (e) => {
      this.keys[e.key] = true;
    });
    window.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });
  }

  setName(name) {
    this.name = name || "Octo";
  }

  reset() {
    this.x = this.canvas.width / 2;
    this.y = this.canvas.height / 2;
    this.size = 26; // radius
    this.speed = 220;
    this.growth = 0;
    this.hitTimer = 0;
    this.shakeTimer = 0;
  }

  grow(amount = 2) {
    this.growth += amount * 0.2;
    if (this.growth >= 1) {
      this.size += this.growth;
      this.growth = 0;
    }
    // speed slightly increases with size for a snappy feel
    this.speed = 220 + Math.min(80, (this.size - 26) * 2);
  }

  update(dt) {
    let dx = 0;
    let dy = 0;
    if (this.hitTimer > 0) this.hitTimer -= dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.keys["ArrowLeft"]) dx -= 1;
    if (this.keys["ArrowRight"]) dx += 1;
    if (this.keys["ArrowUp"]) dy -= 1;
    if (this.keys["ArrowDown"]) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      this.x += dx * this.speed * dt;
      this.y += dy * this.speed * dt;
    }

    // clamp to canvas
    this.x = Math.max(this.size, Math.min(this.canvas.width - this.size, this.x));
    this.y = Math.max(this.size, Math.min(this.canvas.height - this.size, this.y));
  }

  draw(ctx, time) {
    // wobble for a cute swim
    const wiggle = Math.sin(time * 5) * 2;
    ctx.save();
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      const intensity = Math.min(1, this.shakeTimer / 0.3) * 4;
      shakeX = (Math.random() - 0.5) * intensity;
      shakeY = (Math.random() - 0.5) * intensity;
    }
    ctx.translate(this.x + shakeX, this.y + shakeY);

    if (this.hitTimer > 0) {
      ctx.shadowColor = "rgba(255,60,60,0.8)";
      ctx.shadowBlur = 18;
    } else {
      ctx.shadowBlur = 0;
    }

    // body with gradient
    const bodyGrad = ctx.createLinearGradient(-this.size, -this.size, this.size, this.size);
    bodyGrad.addColorStop(0, "#f89bc7");
    bodyGrad.addColorStop(1, "#f06b9d");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.size, this.size * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // head shine
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.ellipse(-this.size * 0.25, -this.size * 0.3, this.size * 0.25, this.size * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // eyes proportional to body
    ctx.fillStyle = "#0b1c2c";
    const eyeRx = Math.max(3, this.size * 0.14);
    const eyeRy = Math.max(3, this.size * 0.16);
    ctx.beginPath();
    ctx.ellipse(-this.size * 0.25, -this.size * 0.05, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(this.size * 0.25, -this.size * 0.05, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // tentacles
    ctx.fillStyle = "#ef6fa7";
    const legs = 6;
    for (let i = 0; i < legs; i++) {
      const angle = (Math.PI / (legs - 1)) * i + wiggle * 0.03;
      const lx = Math.cos(angle) * this.size * 0.6;
      const ly = Math.sin(angle) * this.size * 0.6 + this.size * 0.6;
      ctx.beginPath();
      ctx.ellipse(lx, ly, this.size * 0.25, this.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // suction cups
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < legs; i++) {
      const angle = (Math.PI / (legs - 1)) * i + wiggle * 0.03;
      const lx = Math.cos(angle) * this.size * 0.6;
      const ly = Math.sin(angle) * this.size * 0.6 + this.size * 0.6;
      ctx.beginPath();
      ctx.ellipse(lx, ly + this.size * 0.08, this.size * 0.1, this.size * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // name tag above head
    if (this.name) {
      ctx.font = `bold ${Math.max(14, this.size * 0.6)}px "Segoe UI", sans-serif`;
      ctx.fillStyle = "#08354f";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.name, 0, -this.size * 1.4);
    }
    ctx.restore();
  }
}

const FOOD_TYPES = [
  { name: "Shrimp", score: 50, size: 10, unlock: 0, color: "#ff9a3c", weight: 5 },
  { name: "Small Fish", score: 100, size: 16, unlock: 400, color: "#7bdff2", weight: 3 },
  { name: "Clam", score: 150, size: 20, unlock: 800, color: "#d3c0f9", weight: 2 },
  { name: "Crab", score: 200, size: 26, unlock: 1200, color: "#ff8fa3", weight: 1 },
];

const ENEMY_TYPES = [
  // colors picked to match provided reference: light gray spotted leopard, warm brown seal, blue shark
  { name: "Sea Leopard", size: 30, color: "#c4c7cc", interval: 30000, score: -100 },
  { name: "Seal", size: 24, color: "#8a5632", interval: 15000, score: -50 },
  { name: "Shark", size: 40, color: "#4c7cab", interval: 60000, score: null }, // null indicates instant loss
];

class Food {
  constructor(type, canvas) {
    this.type = type;
    this.canvas = canvas;
    this.size = type.size;
    this.spawnFromEdge();
    // faster for higher-point food
    const speedFactor = 1 + this.type.score / 250;
    this.baseSpeed = (30 + Math.random() * 25) * speedFactor;
    this.waveSpeed = 1 + Math.random() * 1.2;
    this.waveAmplitude = 8 + Math.random() * 6;
    this.angle = Math.random() * Math.PI * 2;
  }

  spawnFromEdge() {
    const edge = Math.floor(Math.random() * 4);
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (edge === 0) {
      this.x = Math.random() * w;
      this.y = -this.size;
    } else if (edge === 1) {
      this.x = w + this.size;
      this.y = Math.random() * h;
    } else if (edge === 2) {
      this.x = Math.random() * w;
      this.y = h + this.size;
    } else {
      this.x = -this.size;
      this.y = Math.random() * h;
    }
    const target = { x: w / 2, y: h / 2 };
    const dir = Math.atan2(target.y - this.y, target.x - this.x);
    this.vx = Math.cos(dir);
    this.vy = Math.sin(dir);
  }

  update(dt, time) {
    const sine = Math.sin(time * this.waveSpeed) * this.waveAmplitude;
    const cos = Math.cos(time * this.waveSpeed) * this.waveAmplitude;
    this.x += this.vx * this.baseSpeed * dt + -this.vy * sine * 0.4 * dt;
    this.y += this.vy * this.baseSpeed * dt + this.vx * cos * 0.4 * dt;
  }

  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0b1c2c33";

    const tilt = Math.sin(time * 2) * 0.15;
    ctx.rotate(tilt);
    ctx.fillStyle = this.type.color;

    switch (this.type.name) {
      case "Shrimp":
        // segmented curved shrimp
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.8, -this.size * 0.1);
        ctx.quadraticCurveTo(-this.size * 0.4, -this.size * 0.8, this.size * 0.5, -this.size * 0.25);
        ctx.quadraticCurveTo(this.size * 0.8, this.size * 0.2, -this.size * 0.4, this.size * 0.45);
        ctx.quadraticCurveTo(-this.size * 0.9, this.size * 0.25, -this.size * 0.8, -this.size * 0.1);
        ctx.fill();
        // tail fan
        ctx.beginPath();
        ctx.moveTo(this.size * 0.55, -this.size * 0.1);
        ctx.lineTo(this.size * 0.95, -this.size * 0.35);
        ctx.lineTo(this.size * 0.95, this.size * 0.15);
        ctx.closePath();
        ctx.fill();
        break;
      case "Small Fish":
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        // tail
        ctx.beginPath();
        ctx.moveTo(-this.size, 0);
        ctx.lineTo(-this.size * 1.3, -this.size * 0.5);
        ctx.lineTo(-this.size * 1.3, this.size * 0.5);
        ctx.closePath();
        ctx.fill();
        break;
      case "Clam":
        ctx.beginPath();
        ctx.moveTo(-this.size, 0);
        ctx.quadraticCurveTo(-this.size * 0.7, -this.size, 0, -this.size * 0.8);
        ctx.quadraticCurveTo(this.size * 0.7, -this.size, this.size, 0);
        ctx.quadraticCurveTo(this.size * 0.7, this.size, 0, this.size * 0.8);
        ctx.quadraticCurveTo(-this.size * 0.7, this.size, -this.size, 0);
        ctx.fill();
        break;
      case "Crab":
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size * 0.9, this.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        // legs
        ctx.strokeStyle = this.type.color;
        ctx.lineWidth = 3;
        for (let i = -1; i <= 1; i += 2) {
          ctx.beginPath();
          ctx.moveTo(-this.size * 0.6 * i, this.size * 0.4);
          ctx.lineTo(-this.size * 0.9 * i, this.size * 0.7);
          ctx.stroke();
        }
        // claws
        ctx.beginPath();
        ctx.moveTo(this.size * 0.6, -this.size * 0.3);
        ctx.lineTo(this.size * 1.1, -this.size * 0.6);
        ctx.lineTo(this.size * 0.9, -this.size * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-this.size * 0.6, -this.size * 0.3);
        ctx.lineTo(-this.size * 1.1, -this.size * 0.6);
        ctx.lineTo(-this.size * 0.9, -this.size * 0.1);
        ctx.closePath();
        ctx.fill();
        break;
      default:
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // face
    ctx.fillStyle = "#0b1c2c";
    const isShrimp = this.type.name === "Shrimp";
    const eyeOffset = isShrimp ? this.size * 0.22 : this.size * 0.3;
    const eyeSize = Math.max(1.8, this.size * (isShrimp ? 0.1 : 0.16));
    ctx.beginPath();
    ctx.arc(-eyeOffset, -this.size * 0.05, eyeSize, 0, Math.PI * 2);
    ctx.arc(eyeOffset, -this.size * 0.05, eyeSize, 0, Math.PI * 2);
    ctx.fill();

    // smile
    ctx.strokeStyle = "#0b1c2c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const mouthY = isShrimp ? this.size * 0.24 : this.size * 0.12;
    const mouthR = isShrimp ? this.size * 0.18 : this.size * 0.22;
    ctx.arc(0, mouthY, mouthR, 0, Math.PI);
    ctx.stroke();

    ctx.restore();
  }
}

class Enemy {
  constructor(type, canvas) {
    this.type = type;
    this.canvas = canvas;
    this.size = type.size;
    this.spawnFromEdge();
    const speedFactor = 1 + Math.abs(type.score ?? 200) / 200; // shark uses 200 baseline
    this.speed = (80 + Math.random() * 40) * speedFactor;
    this.waveSpeed = 1 + Math.random() * 0.8;
    this.waveAmplitude = 12 + Math.random() * 10;
    // pre-generate spots for sea leopard
    if (this.type.name === "Sea Leopard") {
      this.spots = Array.from({ length: 9 }, () => ({
        x: this.size * (Math.random() * 1.2 - 0.4),
        y: this.size * (Math.random() * 0.8 - 0.4),
        rx: this.size * (0.08 + Math.random() * 0.12),
        ry: this.size * (0.06 + Math.random() * 0.1),
      }));
    }
  }

  spawnFromEdge() {
    const edge = Math.floor(Math.random() * 4);
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (edge === 0) {
      this.x = Math.random() * w;
      this.y = -this.size * 1.2;
    } else if (edge === 1) {
      this.x = w + this.size * 1.2;
      this.y = Math.random() * h;
    } else if (edge === 2) {
      this.x = Math.random() * w;
      this.y = h + this.size * 1.2;
    } else {
      this.x = -this.size * 1.2;
      this.y = Math.random() * h;
    }
    const target = { x: w / 2, y: h / 2 };
    const dir = Math.atan2(target.y - this.y, target.x - this.x);
    this.vx = Math.cos(dir);
    this.vy = Math.sin(dir);
  }

  update(dt, time) {
    const lateral = Math.sin(time * this.waveSpeed) * this.waveAmplitude;
    this.x += this.vx * this.speed * dt + -this.vy * lateral * dt;
    this.y += this.vy * this.speed * dt + this.vx * lateral * dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.shadowColor = "rgba(255,40,40,0.85)";
    ctx.shadowBlur = 24;

    const baseColor = this.type.color;
    const bellyColor = this.type.name === "Shark" ? "#e9f2ff" : this.type.name === "Sea Leopard" ? "#f1f2f4" : "#f3d8b8";
    const grad = ctx.createLinearGradient(-this.size, -this.size, this.size, this.size);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(1, "#ffffff88");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 3;

    // Different silhouette per enemy with reference style
    if (this.type.name === "Shark") {
      // long body
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 1.6, this.size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // dorsal fin
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-this.size * 0.1, -this.size * 0.9);
      ctx.lineTo(this.size * 0.3, -this.size * 1.6);
      ctx.lineTo(this.size * 0.5, -this.size * 0.7);
      ctx.closePath();
      ctx.fill();
      // tail
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-this.size * 1.6, 0);
      ctx.lineTo(-this.size * 2, -this.size * 0.6);
      ctx.lineTo(-this.size * 2, this.size * 0.6);
      ctx.closePath();
      ctx.fill();
      // belly
      ctx.fillStyle = bellyColor;
      ctx.beginPath();
      ctx.ellipse(this.size * 0.1, this.size * 0.1, this.size * 0.9, this.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type.name === "Sea Leopard") {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 1.3, this.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // belly
      ctx.fillStyle = bellyColor;
      ctx.beginPath();
      ctx.ellipse(this.size * 0.1, this.size * 0.15, this.size * 0.9, this.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      // spots
      ctx.fillStyle = "rgba(80,80,80,0.35)";
      const spots = this.spots || [];
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // flippers
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(this.size * 0.3, this.size * 0.3);
      ctx.lineTo(this.size * 0.9, this.size * 0.8);
      ctx.lineTo(this.size * 0.2, this.size * 0.6);
      ctx.closePath();
      ctx.fill();
    } else {
      // Seal (brown)
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 1.1, this.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // belly
      ctx.fillStyle = bellyColor;
      ctx.beginPath();
      ctx.ellipse(this.size * 0.2, this.size * 0.15, this.size * 0.85, this.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // whiskers
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 1.8;
      for (let dir = -1; dir <= 1; dir += 2) {
        ctx.beginPath();
        ctx.moveTo(this.size * 0.5, this.size * 0.1 * dir);
        ctx.lineTo(this.size * 0.9, this.size * 0.2 * dir);
        ctx.moveTo(this.size * 0.5, this.size * 0.18 * dir);
        ctx.lineTo(this.size * 0.9, this.size * 0.3 * dir);
        ctx.stroke();
      }
      // tail
      ctx.beginPath();
      ctx.moveTo(-this.size * 1.1, 0);
      ctx.lineTo(-this.size * 1.5, -this.size * 0.4);
      ctx.lineTo(-this.size * 1.5, this.size * 0.4);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fill();
    }

    // face
    // face
    ctx.fillStyle = "#0b1c2c";
    const eyeSize = Math.max(2.5, this.size * 0.12);
    const leftEye = { x: this.size * 0.32, y: -this.size * 0.12 };
    const rightEye = { x: this.size * 0.7, y: -this.size * 0.06 };
    ctx.beginPath();
    ctx.arc(leftEye.x, leftEye.y, eyeSize, 0, Math.PI * 2);
    ctx.arc(rightEye.x, rightEye.y, eyeSize, 0, Math.PI * 2);
    ctx.fill();

    // fierce eyebrows
    ctx.strokeStyle = "#0b1c2c";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(leftEye.x - eyeSize * 1.4, leftEye.y - eyeSize * 1.2);
    ctx.lineTo(leftEye.x + eyeSize * 0.6, leftEye.y - eyeSize * 0.2);
    ctx.moveTo(rightEye.x - eyeSize * 0.6, rightEye.y - eyeSize * 0.2);
    ctx.lineTo(rightEye.x + eyeSize * 1.4, rightEye.y - eyeSize * 1.2);
    ctx.stroke();

    // mouth with teeth
    const mouthX = this.size * 0.5;
    const mouthY = this.size * 0.12;
    const mouthR = this.size * 0.22;
    ctx.fillStyle = "#e64b4b";
    ctx.beginPath();
    ctx.arc(mouthX, mouthY, mouthR, Math.PI * 0.1, Math.PI * 0.9, false);
    ctx.lineTo(mouthX - mouthR, mouthY);
    ctx.closePath();
    ctx.fill();
    // teeth
    ctx.fillStyle = "#fff";
    const teethCount = 5;
    for (let i = 0; i < teethCount; i++) {
      const t = i / (teethCount - 1);
      const tx = mouthX - mouthR + t * mouthR * 2;
      const ty = mouthY + mouthR * 0.2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + mouthR * 0.12, ty + mouthR * 0.2);
      ctx.lineTo(tx - mouthR * 0.12, ty + mouthR * 0.2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

class GameManager {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.scoreEl = document.getElementById("scoreValue");
    this.scoreDeltaContainer = document.getElementById("scoreDeltaContainer");
    this.overlay = document.getElementById("overlay");
    this.overlayTitle = document.getElementById("overlayTitle");
    this.overlayMessage = document.getElementById("overlayMessage");
    this.restartBtn = document.getElementById("restartBtn");
    this.startModal = document.getElementById("startModal");
    this.nameInput = document.getElementById("nameInput");
    this.startBtn = document.getElementById("startBtn");
    this.handleResize();
    window.addEventListener("resize", () => this.handleResize());

    this.player = new Octopus(this.canvas);
    this.foods = [];
    this.enemies = [];
    this.score = 0;
    this.lastTime = 0;
    this.running = false;
    this.hasScoreChanged = false;
    this.startTimestamp = 0;

    // spawn trackers
    this.foodTimer = 0;
    this.enemyTimers = {
      Seal: 0,
      "Sea Leopard": 0,
      Shark: 0,
    };

    this.restartBtn.addEventListener("click", () => this.restart());

    // name input sanitization
    this.nameInput.addEventListener("input", () => {
      const sanitized = this.nameInput.value.replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 10);
      this.nameInput.value = sanitized;
    });
    this.startBtn.addEventListener("click", () => this.startGame());

    // legend toggle
    const legend = document.getElementById("legend");
    const legendToggle = document.getElementById("legendToggle");
    legendToggle.addEventListener("click", () => {
      legend.classList.toggle("legend-collapsed");
    });
  }

  drawLegend() {
    const canvases = document.querySelectorAll(".legend-canvas");
    canvases.forEach((c) => {
      const type = c.dataset.type;
      const ctx = c.getContext("2d");
      drawLegendIcon(ctx, type);
    });
  }

  addScoreDelta(amount) {
    if (!this.scoreDeltaContainer) return;
    const el = document.createElement("div");
    el.className = "score-delta " + (amount >= 0 ? "positive" : "negative");
    el.textContent = `${amount >= 0 ? "+" : ""}${amount}`;
    this.scoreDeltaContainer.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2000);
  }

  handleResize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  startGame() {
    const name = this.nameInput.value.trim() || "Octo";
    this.player.setName(name);
    this.score = 0;
    this.hasScoreChanged = false;
    this.foods = [];
    this.enemies = [];
    this.player.reset();
    this.startTimestamp = performance.now();
    this.enemyTimers = { Seal: 0, "Sea Leopard": 0, Shark: 0 };
    this.foodTimer = 0;
    this.running = true;
    this.overlay.classList.add("hidden");
    this.startModal.classList.add("hidden");
    requestAnimationFrame((t) => {
      this.lastTime = t;
      this.loop(t);
    });
  }

  restart() {
    this.score = 0;
    this.hasScoreChanged = false;
    this.foods = [];
    this.enemies = [];
    this.player.reset();
    this.startTimestamp = performance.now();
    this.enemyTimers = { Seal: 0, "Sea Leopard": 0, Shark: 0 };
    this.foodTimer = 0;
    this.running = true;
    this.overlay.classList.add("hidden");
    requestAnimationFrame((t) => {
      this.lastTime = t;
      this.loop(t);
    });
  }

  availableFoodTypes() {
    return FOOD_TYPES.filter((f) => this.score >= f.unlock);
  }

  spawnFood(dt) {
    this.foodTimer += dt * 1000;
    const interval = 1800; // base food spawn rate
    if (this.foodTimer < interval) return;
    this.foodTimer = 0;
    const unlocked = this.availableFoodTypes();
    if (!unlocked.length) return;
    // weighted pick so lower-score food appears more
    const totalWeight = unlocked.reduce((s, f) => s + f.weight, 0);
    let pick = Math.random() * totalWeight;
    let chosen = unlocked[0];
    for (const f of unlocked) {
      pick -= f.weight;
      if (pick <= 0) {
        chosen = f;
        break;
      }
    }
    this.foods.push(new Food(chosen, this.canvas));
  }

  spawnEnemies(dt, currentTime) {
    const elapsed = currentTime - this.startTimestamp;
    if (elapsed < 15000) return; // enemies wait 15s before first spawn
    ENEMY_TYPES.forEach((type) => {
      this.enemyTimers[type.name] += dt * 1000;
      if (this.enemyTimers[type.name] >= type.interval) {
        this.enemies.push(new Enemy(type, this.canvas));
        this.enemyTimers[type.name] = 0;
      }
    });
  }

  checkCollisions() {
    // Food
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      const dist = Math.hypot(this.player.x - f.x, this.player.y - f.y);
      if (dist < this.player.size + f.size) {
        if (this.player.size > f.size) {
          this.score += f.type.score;
          this.hasScoreChanged = true;
          this.addScoreDelta(f.type.score);
          this.player.grow();
          this.foods.splice(i, 1);
        }
      }
    }

    // Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const dist = Math.hypot(this.player.x - e.x, this.player.y - e.y);
      if (dist < this.player.size + e.size) {
        if (e.type.name === "Shark") {
          this.player.hitTimer = 0.5;
          this.player.shakeTimer = 0.4;
          this.endGame(false, "The shark caught you!");
          return;
        }
        this.score += e.type.score; // negative values reduce score
        this.hasScoreChanged = true;
        this.addScoreDelta(e.type.score);
        this.player.hitTimer = 0.5;
        this.player.shakeTimer = 0.35;
        this.enemies.splice(i, 1);
      }
    }
  }

  updateUI() {
    this.scoreEl.textContent = Math.max(0, Math.floor(this.score));
  }

  endGame(win, reason) {
    this.running = false;
    this.overlayTitle.textContent = win ? "You Win!" : "Game Over";
    this.overlayMessage.textContent = reason;
    this.overlay.classList.remove("hidden");
  }

  drawBackground(time) {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // water gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#8de4ff");
    grad.addColorStop(0.5, "#5bb2d4");
    grad.addColorStop(1, "#2f6c8d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // seabed
    ctx.fillStyle = "#e7c690";
    ctx.fillRect(0, canvas.height - 80, canvas.width, 80);

    // rocks
    ctx.fillStyle = "#8c8d94";
    for (let i = 0; i < 5; i++) {
      const rx = (canvas.width / 5) * i + 40;
      const ry = canvas.height - 60 + Math.sin(time * 0.2 + i) * 2;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 60, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // seaweed
    for (let i = 0; i < 12; i++) {
      const x = (canvas.width / 12) * i + 20;
      const sway = Math.sin(time * 1.5 + i) * 8;
      ctx.strokeStyle = "#2f8a5f";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(x, canvas.height - 10);
      ctx.quadraticCurveTo(x + sway, canvas.height - 60, x, canvas.height - 120);
      ctx.stroke();
    }
  }

  loop(timestamp) {
    if (!this.running) return;
    const dt = (timestamp - this.lastTime) / 1000 || 0;
    this.lastTime = timestamp;
    const timeSec = timestamp / 1000;

    this.drawBackground(timeSec);
    this.spawnFood(dt);
    this.spawnEnemies(dt, timestamp);

    this.player.update(dt);
    this.foods.forEach((f) => f.update(dt, timeSec));
    this.enemies.forEach((e) => e.update(dt, timeSec));

    this.checkCollisions();
    this.updateUI();

    // draw entities
    this.foods.forEach((f) => f.draw(this.ctx, timeSec));
    this.enemies.forEach((e) => e.draw(this.ctx));
    this.player.draw(this.ctx, timeSec);

    // win / lose checks
    if (this.hasScoreChanged && this.score <= 0) {
      this.endGame(false, "Your score dropped to zero.");
    } else if (this.score >= 2000) {
      this.endGame(true, "You reached 2000 points!");
    } else {
      requestAnimationFrame((t) => this.loop(t));
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new GameManager();
  game.drawLegend();
});

// helper to draw mini icons for legend
function drawLegendIcon(ctx, name) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  const time = 0;

  const foodType = FOOD_TYPES.find((f) => f.name === name);
  if (foodType) {
    const dummy = new Food(foodType, { width: ctx.canvas.width, height: ctx.canvas.height });
    dummy.size = Math.min(14, ctx.canvas.width / 3);
    dummy.x = ctx.canvas.width / 2;
    dummy.y = ctx.canvas.height / 2;
    dummy.draw(ctx, time);
    ctx.restore();
    return;
  }

  const enemyType = ENEMY_TYPES.find((e) => e.name === name);
  if (enemyType) {
    const dummy = new Enemy(enemyType, { width: ctx.canvas.width, height: ctx.canvas.height });
    dummy.size = Math.min(14, ctx.canvas.width / 3);
    dummy.x = ctx.canvas.width / 2;
    dummy.y = ctx.canvas.height / 2;
    dummy.draw(ctx, time);
    ctx.restore();
    return;
  }

  ctx.restore();
}
