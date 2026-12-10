"use strict";

window.GeyserUI = class GeyserUI {
  constructor(canvas) {
    this.canvas = canvas;
  }

  point(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (this.canvas.width / rect.width),
      y: (event.clientY - rect.top) * (this.canvas.height / rect.height)
    };
  }

  roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  button(ctx, x, y, width, height, label, hover = false) {
    ctx.save();
    ctx.shadowColor = hover ? "rgba(105, 224, 205, 0.45)" : "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = hover ? 18 : 8;
    ctx.fillStyle = hover ? "#1b5a58" : "#12343a";
    ctx.strokeStyle = hover ? "#9ef7e7" : "#5ebcaf";
    ctx.lineWidth = hover ? 3 : 2;
    this.roundedRect(ctx, x, y, width, height, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#dffbf6";
    ctx.font = "700 20px Segoe UI";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + width / 2, y + height / 2);
    ctx.restore();
  }
};
