"use strict";

class GeyserGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.lastTime = 0;
    this.elapsed = 0;
    this.spectroscope = new window.Spectroscope();
    this.level = window.GeyserLevels.list[0];
  }

  start() {
    requestAnimationFrame((time) => this.loop(time));
  }

  loop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.elapsed += delta;
    this.update(delta);
    this.render();
    requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(delta) {
    this.elapsed += 0;
  }

  render() {
    const ctx = this.context;
    ctx.clearRect(0, 0, this.width, this.height);

    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, "#071920");
    sky.addColorStop(0.55, "#12363a");
    sky.addColorStop(1, "#1d554d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#8ff3df";
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 173 + this.elapsed * 18) % (this.width + 80)) - 40;
      ctx.beginPath();
      ctx.arc(x, 155 + (i % 4) * 34, 70 + (i % 3) * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#17382f";
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.quadraticCurveTo(180, 520, 390, 610);
    ctx.quadraticCurveTo(620, 700, 820, 590);
    ctx.quadraticCurveTo(1050, 480, 1280, 610);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#6c9b8f";
    ctx.beginPath();
    ctx.ellipse(640, 650, 360, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b7771";
    ctx.beginPath();
    ctx.ellipse(640, 642, 300, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    this.renderVent(310, 590);
    this.renderVent(1010, 590);

    ctx.fillStyle = "#071116";
    ctx.fillRect(460, 250, 360, 270);
    ctx.strokeStyle = "#73d8ca";
    ctx.lineWidth = 7;
    ctx.strokeRect(460, 250, 360, 270);

    ctx.fillStyle = "#bff8ed";
    ctx.font = "700 34px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("GEYSER SPECTRUM", 640, 330);
    ctx.fillStyle = "#73d8ca";
    ctx.font = "600 16px Segoe UI";
    ctx.fillText("PHASE 1 FOUNDATION", 640, 372);
    ctx.fillStyle = "#e2f8f4";
    ctx.font = "18px Segoe UI";
    ctx.fillText("Spectroscope system initializing...", 640, 430);
  }

  renderVent(x, y) {
    const ctx = this.context;
    ctx.fillStyle = "#3f5950";
    ctx.beginPath();
    ctx.moveTo(x - 42, y);
    ctx.lineTo(x - 28, y - 84);
    ctx.lineTo(x + 28, y - 84);
    ctx.lineTo(x + 42, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(210, 255, 247, 0.32)";
    for (let i = 0; i < 5; i += 1) {
      const rise = ((this.elapsed * 38 + i * 27) % 110);
      ctx.beginPath();
      ctx.arc(x + (i % 2 ? 12 : -10), y - 70 - rise, 12 + i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.GeyserGame = GeyserGame;
