"use strict";

class GeyserGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.lastTime = 0;
    this.elapsed = 0;
    this.state = "menu";
    this.hoveredButton = null;
    this.ui = new window.GeyserUI(canvas);
    this.spectroscope = new window.Spectroscope();
    this.level = window.GeyserLevels.list[0];
    this.buttons = [
      { id: "play", label: "PLAY", x: 490, y: 332, width: 300, height: 58 },
      { id: "instructions", label: "HOW TO PLAY", x: 490, y: 402, width: 300, height: 58 },
      { id: "levels", label: "LEVEL SELECT", x: 490, y: 472, width: 300, height: 58 },
      { id: "credits", label: "CREDITS", x: 490, y: 542, width: 300, height: 58 }
    ];
    this.bindInput();
  }

  bindInput() {
    this.canvas.addEventListener("mousemove", (event) => {
      const point = this.ui.point(event);
      this.hoveredButton = this.getButtonAt(point);
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.hoveredButton = null;
    });

    this.canvas.addEventListener("click", (event) => {
      const point = this.ui.point(event);
      const button = this.getButtonAt(point);
      if (button) {
        this.activateButton(button.id);
        return;
      }

      if (this.state !== "menu") {
        const back = { x: 50, y: 62, width: 150, height: 48 };
        if (this.pointInRect(point, back)) {
          this.state = "menu";
        }
      }
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        this.state = "menu";
      } else if (event.key === "Enter" && this.state === "menu") {
        this.activateButton("play");
      }
    });
  }

  pointInRect(point, rect) {
    return point.x >= rect.x &&
      point.x <= rect.x + rect.width &&
      point.y >= rect.y &&
      point.y <= rect.y + rect.height;
  }

  getButtonAt(point) {
    if (this.state !== "menu") {
      return null;
    }
    return this.buttons.find((button) => this.pointInRect(point, button)) || null;
  }

  activateButton(id) {
    if (id === "play") {
      this.state = "play";
    } else if (id === "instructions") {
      this.state = "instructions";
    } else if (id === "levels") {
      this.state = "levels";
    } else if (id === "credits") {
      this.state = "credits";
    }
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

    if (this.state === "menu") {
      this.renderMenu();
    } else if (this.state === "instructions") {
      this.renderPanel("HOW TO PLAY", [
        "1. Use the spectroscope controls to align spectrum bands.",
        "2. Match the target absorption pattern.",
        "3. Chain clean matches to extend your timer.",
        "4. Complete the elemental lock before pressure erupts."
      ]);
    } else if (this.state === "levels") {
      this.renderPanel("LEVEL SELECT", [
        "01  FIRST LIGHT",
        "02  SPLIT SPECTRUM",
        "03  THERMAL CROSSROADS",
        "04  PRESSURE CASCADE",
        "05  THE FINAL SPECTRUM"
      ]);
    } else if (this.state === "credits") {
      this.renderPanel("CREDITS", [
        "GEYSER SPECTRUM",
        "HTML5 Canvas logic puzzle",
        "Designed for keyboard and mouse",
        "Phase 2 — Main Menu & Navigation"
      ]);
    } else {
      this.renderPanel("LEVEL 1 — FIRST LIGHT", [
        "The spectroscope station is ready.",
        "Gameplay begins in the next development phase."
      ]);
    }
  }

  renderMenu() {
    const ctx = this.context;
    ctx.fillStyle = "rgba(5, 18, 23, 0.82)";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#bdf9ed";
    ctx.font = "800 74px Segoe UI";
    ctx.fillText("GEYSER", 640, 170);
    ctx.fillStyle = "#71d8c7";
    ctx.font = "700 52px Segoe UI";
    ctx.fillText("SPECTRUM", 640, 230);

    ctx.fillStyle = "#86aaa4";
    ctx.font = "600 16px Segoe UI";
    ctx.letterSpacing = "4px";
    ctx.fillText("GEOTHERMAL LOGIC SYSTEM", 640, 270);

    for (const button of this.buttons) {
      this.ui.button(ctx, button.x, button.y, button.width, button.height, button.label, this.hoveredButton === button);
    }

    ctx.fillStyle = "#78988f";
    ctx.font = "14px Segoe UI";
    ctx.fillText("ENTER TO PLAY  •  ESC TO RETURN", 640, 680);
  }

  renderPanel(title, lines) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(5, 18, 23, 0.88)";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = "#0b2428";
    ctx.strokeStyle = "#69bfb1";
    ctx.lineWidth = 3;
    ctx.fillRect(210, 145, 860, 430);
    ctx.strokeRect(210, 145, 860, 430);

    ctx.fillStyle = "#c9f7ed";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = "800 38px Segoe UI";
    ctx.fillText(title, 640, 210);

    ctx.fillStyle = "#c1ddd7";
    ctx.font = "22px Segoe UI";
    lines.forEach((line, index) => {
      ctx.fillText(line, 640, 292 + index * 48);
    });

    this.ui.button(ctx, 50, 62, 150, 48, "←  BACK", false);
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
