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
    this.audio = new window.GeyserAudio();
    this.spectroscope = new window.Spectroscope();
    this.level = window.GeyserLevels.list[0];
    this.activeLevelIndex = 0;
    this.targetPattern = this.level.patterns[0];
    this.patternIndex = 0;
    this.lockUnlocked = false;
    this.lockSequenceIndex = 0;
    this.combo = 0;
    this.timeRemaining = this.level.timeLimit;
    this.timerBonus = 0;
    this.maxTime = this.level.timeLimit;
    this.pressure = 0;
    this.pressureCycle = this.level.pressureCycle;
    this.routeBlocked = false;
    this.matchFeedback = "Align the target bands";
    this.matchFeedbackTime = 0;
    this.matchesAttempted = 0;
    this.matchesCorrect = 0;
    this.buttons = [
      { id: "play", label: "PLAY", x: 490, y: 332, width: 300, height: 58 },
      { id: "instructions", label: "HOW TO PLAY", x: 490, y: 402, width: 300, height: 58 },
      { id: "levels", label: "LEVEL SELECT", x: 490, y: 472, width: 300, height: 58 },
      { id: "credits", label: "CREDITS", x: 490, y: 542, width: 300, height: 58 }
    ];
    this.unlockedLevel = Math.max(1, Number(localStorage.getItem("geyser-unlocked-level") || 1));
    this.bestScores = JSON.parse(localStorage.getItem("geyser-best-scores") || "{}");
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
        if (this.state === "play") {
          const bandIndex = this.getClickedBand(point);
          if (bandIndex !== null) {
            this.spectroscope.setBand(bandIndex);
          }
          if (this.pointInRect(point, { x: 1040, y: 490, width: 88, height: 52 })) {
            this.spectroscope.shift(-1);
          }
          if (this.pointInRect(point, { x: 1136, y: 490, width: 88, height: 52 })) {
            this.spectroscope.shift(1);
          }
        }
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
      } else if (this.state === "play") {
        if (event.key === "m" || event.key === "M") {
          this.audio.toggle();
        }
        if (event.key === "Tab") {
          event.preventDefault();
          this.spectroscope.selectUnit(
            this.spectroscope.unitId >= this.level.stations ? 1 : this.spectroscope.unitId + 1
          );
        }
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
          this.spectroscope.shift(-1);
        } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
          this.spectroscope.shift(1);
        } else if (/^[1-6]$/.test(event.key)) {
          this.spectroscope.setBand(Number(event.key) - 1);
        } else if (event.key === "q" || event.key === "Q") {
          this.spectroscope.adjustDispersion(-5);
        } else if (event.key === "e" || event.key === "E") {
          this.spectroscope.adjustDispersion(5);
        } else if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          this.tryMatch();
        }
      } else if ((this.state === "victory" || this.state === "gameover") && (event.key === "r" || event.key === "R")) {
        this.startLevel(this.activeLevelIndex);
      } else if (this.state === "victory" && (event.key === "n" || event.key === "N") && this.activeLevelIndex < 4) {
        this.startLevel(this.activeLevelIndex + 1);
      } else if ((this.state === "victory" || this.state === "gameover") && (event.key === "m" || event.key === "M")) {
        this.state = "menu";
      } else if (this.state === "levels" && /^[1-5]$/.test(event.key)) {
        this.startLevel(Number(event.key) - 1);
      }
    });
  }

  tryMatch() {
    if (this.routeBlocked) {
      this.combo = 0;
      this.matchFeedback = "ROUTE BLOCKED — WAIT";
      this.matchFeedbackTime = 1.8;
      this.audio.tone(120, 0.18);
      return;
    }
    this.matchesAttempted += 1;
    const bandIndex = this.spectroscope.selectedBand;
    const expected = this.targetPattern[this.lockSequenceIndex];
    if (expected === bandIndex) {
      this.matchesCorrect += 1;
      this.lockSequenceIndex += 1;
      this.combo += 1;
      this.timerBonus = Math.min(8, 2 + this.combo);
      this.timeRemaining = Math.min(this.maxTime + 30, this.timeRemaining + this.timerBonus);
      if (this.lockSequenceIndex >= this.targetPattern.length) {
        this.lockUnlocked = true;
        this.unlockedLocks += 1;
        this.score += 1000 + this.combo * 100 + Math.ceil(this.timeRemaining);
        this.matchFeedback = "ELEMENTAL LOCK UNLOCKED";
        this.matchFeedbackTime = 2.4;
        this.audio.tone(720, 0.35, 0.055);
        if (this.unlockedLocks >= this.level.targets.length) {
          this.state = "victory";
          this.saveProgress();
        } else {
          this.patternIndex += 1;
          this.targetPattern = this.level.patterns[this.patternIndex];
          this.lockSequenceIndex = 0;
          this.lockUnlocked = false;
        }

      } else {
        this.matchFeedback = "LINE CONFIRMED — CONTINUE";
        this.matchFeedbackTime = 1.8;
        this.audio.tone(480, 0.12);
      }
    } else {
      this.combo = 0;
      this.timerBonus = 0;
      this.matchFeedback = "ABSORPTION LINES MISALIGNED";
      this.matchFeedbackTime = 1.8;
      this.audio.tone(150, 0.2);
    }
  }

  saveProgress() {
    const levelId = this.level.id;
    const previousBest = this.bestScores[levelId] || 0;
    this.bestScores[levelId] = Math.max(previousBest, this.score);
    localStorage.setItem("geyser-best-scores", JSON.stringify(this.bestScores));
    this.unlockedLevel = Math.max(this.unlockedLevel, Math.min(5, levelId + 1));
    localStorage.setItem("geyser-unlocked-level", String(this.unlockedLevel));
  }

  getClickedBand(point) {
    for (let index = 0; index < this.spectroscope.bands.length; index += 1) {
      const x = 420 + index * 74;
      if (this.pointInRect(point, { x, y: 520, width: 58, height: 92 })) {
        return index;
      }
    }
    return null;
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
      this.startLevel(0);
    } else if (id === "instructions") {
      this.state = "instructions";
    } else if (id === "levels") {
      this.state = "levels";
    } else if (id === "credits") {
      this.state = "credits";
    }
  }

  startLevel(index) {
    this.activeLevelIndex = Math.max(0, Math.min(4, index));
    this.level = window.GeyserLevels.list[this.activeLevelIndex];
    this.targetPattern = this.level.patterns[0];
    this.patternIndex = 0;
    this.lockSequenceIndex = 0;
    this.lockUnlocked = false;
    this.unlockedLocks = 0;
    this.combo = 0;
    this.timerBonus = 0;
    this.timeRemaining = this.level.timeLimit;
    this.maxTime = this.level.timeLimit + 30;
    this.pressureCycle = this.level.pressureCycle;
    this.pressure = 0;
    this.routeBlocked = false;
    this.matchFeedback = "Align the target bands";
    this.matchesAttempted = 0;
    this.matchesCorrect = 0;
    this.score = 0;
    this.state = "play";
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
    if (this.state === "play" && this.timeRemaining > 0) {
      this.timeRemaining = Math.max(0, this.timeRemaining - delta);
      this.pressure = (this.elapsed % this.pressureCycle) / this.pressureCycle;
      const pressureThreshold = this.activeLevelIndex >= 3 ? 0.72 : 0.82;
      this.routeBlocked = this.pressure > pressureThreshold;
      if (this.timeRemaining <= 0) {
        this.state = "gameover";
      }
    }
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

    this.renderCloudBand(ctx);
    this.renderAmbientGlow(ctx);
    this.renderRockyTerrain(ctx);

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

    this.renderSteamField(ctx);
    this.renderVent(310, 590);
    this.renderVent(1010, 590);
    this.renderPressureIndicators(ctx);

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
        "05  THE FINAL SPECTRUM",
        "Press 1–5 to start • Higher levels use tighter timers"
      ]);
    } else if (this.state === "credits") {
      this.renderPanel("CREDITS", [
        "GEYSER SPECTRUM",
        "HTML5 Canvas logic puzzle",
        "Designed for keyboard and mouse",
        "Phase 2 — Main Menu & Navigation"
      ]);
    } else if (this.state === "play") {
      this.renderSpectroscope();
    } else if (this.state === "victory") {
      if (this.activeLevelIndex === 4) {
        const ctx = this.context;
        ctx.save();
        ctx.globalAlpha = 0.12 + Math.sin(this.elapsed * 3) * 0.05;
        ctx.fillStyle = "#9cf7df";
        ctx.beginPath();
        ctx.arc(640, 360, 280, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      this.renderPanel(
        this.activeLevelIndex === 4 ? "FINAL SPECTRUM STABILIZED" : "LEVEL COMPLETE",
        [
          this.level.name,
          `Score: ${this.score}`,
          "Press R to replay.",
          this.activeLevelIndex < 4 ? "Press N for the next level." : "Press N unavailable at the final level.",
          "Press Escape for the main menu."
        ]
      );
    } else if (this.state === "gameover") {
      this.renderPanel("GEOTHERMAL SYSTEM FAILED", [
        `Level ${this.activeLevelIndex + 1}: ${this.level.name}`,
        "Countdown expired.",
        "Press R to retry.",
        "Press Escape for the main menu."
      ]);
    } else {
      this.renderPanel("LEVEL 1 — FIRST LIGHT", [
        "The spectroscope station is ready.",
        "Gameplay begins in the next development phase."
      ]);
    }
  }

  renderSpectroscope() {
    const ctx = this.context;
    ctx.fillStyle = "rgba(5, 18, 23, 0.72)";
    ctx.fillRect(0, 0, this.width, this.height);
    this.ui.button(ctx, 50, 62, 150, 48, "←  BACK", false);

    ctx.fillStyle = "#09191d";
    ctx.fillRect(970, 62, 260, 68);
    ctx.strokeStyle = "#4f9187";
    ctx.strokeRect(970, 62, 260, 68);
    ctx.fillStyle = "#88ada4";
    ctx.font = "700 14px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillText("COUNTDOWN", 990, 86);
    ctx.fillStyle = "#dffbf5";
    ctx.font = "800 24px Segoe UI";
    ctx.fillText(`${Math.ceil(this.timeRemaining)} s`, 990, 116);
    ctx.textAlign = "right";
    ctx.fillStyle = "#73e4bd";
    ctx.fillText(`COMBO x${this.combo}`, 1210, 116);
    ctx.textAlign = "left";
    ctx.fillStyle = this.routeBlocked ? "#f79a78" : "#88ada4";
    ctx.font = "700 13px Segoe UI";
    ctx.fillText(this.routeBlocked ? "ERUPTION — ROUTE BLOCKED" : "PRESSURE CYCLING", 990, 132);
    ctx.fillStyle = "#dffbf5";
    ctx.font = "700 12px Segoe UI";
    ctx.fillText(
      `LEVEL ${this.level.id}  •  ${this.level.name}  •  LOCKS ${this.unlockedLocks}/${this.level.targets.length}`,
      270,
      140
    );
    ctx.fillStyle = this.audio.muted ? "#f79a78" : "#73e4bd";
    ctx.textAlign = "right";
    ctx.fillText(this.audio.muted ? "AUDIO MUTED  [M]" : "AUDIO ON  [M]", 1210, 140);

    ctx.fillStyle = "#09191d";
    ctx.strokeStyle = "#65bdae";
    ctx.lineWidth = 3;
    ctx.fillRect(230, 150, 820, 410);
    ctx.strokeRect(230, 150, 820, 410);

    ctx.fillStyle = "#c8f6ec";
    ctx.textAlign = "left";
    ctx.font = "800 28px Segoe UI";
    ctx.fillText(
      `SPECTROSCOPE UNIT ${String(this.spectroscope.unitId).padStart(2, "0")} / ${String(this.level.stations).padStart(2, "0")}`,
      270,
      205
    );
    ctx.fillStyle = "#84aaa2";
    ctx.font = "600 15px Segoe UI";
    ctx.fillText("SELECT A BAND  •  KEYS 1–6  •  ← / →", 270, 232);

    ctx.fillStyle = "#061012";
    ctx.fillRect(420, 270, 444, 180);
    ctx.strokeStyle = "#3d7770";
    ctx.strokeRect(420, 270, 444, 180);

    const selected = this.spectroscope.getBand();
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createLinearGradient(440, 0, 844, 0);
    this.spectroscope.bands.forEach((band, index) => {
      glow.addColorStop(index / 5, band.color);
    });
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(440, 290, 404, 140);
    ctx.restore();

    ctx.fillStyle = selected.color;
    ctx.shadowColor = selected.color;
    ctx.shadowBlur = 18;
    const bandX = 442 + this.spectroscope.selectedBand * 67 + this.spectroscope.dispersion * 0.18;
    ctx.fillRect(bandX, 300, 34, 120);
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.translate(420, 270);
    ctx.fillStyle = "rgba(201, 250, 242, 0.16)";
    ctx.strokeStyle = "#a1ded2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(184, 20);
    ctx.lineTo(224, 20);
    ctx.lineTo(256, 160);
    ctx.lineTo(152, 160);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    this.spectroscope.bands.forEach((band, index) => {
      const x = 420 + index * 74;
      ctx.fillStyle = this.spectroscope.selectedBand === index ? "#dffbf5" : "#5d817a";
      ctx.fillRect(x, 520, 58, 92);
      ctx.fillStyle = band.color;
      ctx.fillRect(x + 8, 532, 42, 56);
      ctx.fillStyle = this.spectroscope.selectedBand === index ? "#dffbf5" : "#89a69f";
      ctx.font = "700 12px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(String(index + 1), x + 29, 605);
    });

    ctx.fillStyle = "#dffbf5";
    ctx.textAlign = "left";
    ctx.font = "800 22px Segoe UI";
    ctx.fillText(selected.name, 270, 355);
    ctx.fillStyle = "#80aaa1";
    ctx.font = "600 16px Segoe UI";
    ctx.fillText(`${selected.wavelength} nm`, 270, 385);

    ctx.fillStyle = "#09191d";
    ctx.strokeStyle = "#4f9187";
    ctx.fillRect(270, 420, 594, 74);
    ctx.strokeRect(270, 420, 594, 74);
    ctx.fillStyle = "#88ada4";
    ctx.font = "700 14px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillText("TARGET ABSORPTION LINES", 290, 445);
    this.targetPattern.forEach((bandIndex, index) => {
      const band = this.spectroscope.bands[bandIndex];
      ctx.fillStyle = band.color;
      ctx.fillRect(290 + index * 48, 458, 34, 22);
    });
    ctx.fillStyle = this.lockUnlocked || this.matchFeedback.includes("CONFIRMED") ? "#73e4bd" : "#f0b077";
    ctx.textAlign = "right";
    ctx.font = "800 15px Segoe UI";
    ctx.fillText(this.matchFeedback, 844, 445);

    ctx.fillStyle = this.lockUnlocked ? "#73e4bd" : "#718d86";
    ctx.beginPath();
    ctx.arc(980, 430, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#09191d";
    ctx.font = "800 17px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(this.lockUnlocked ? "✓" : "LOCK", 980, 436);

    ctx.textAlign = "center";
    this.ui.button(ctx, 1040, 490, 88, 52, "←", false);
    this.ui.button(ctx, 1136, 490, 88, 52, "→", false);
  }

  renderCloudBand(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#d1f6ed";
    for (let i = 0; i < 8; i += 1) {
      const x = 60 + i * 180 + Math.sin(this.elapsed * 0.12 + i) * 18;
      const y = 110 + (i % 3) * 28;
      ctx.beginPath();
      ctx.ellipse(x, y, 100, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderAmbientGlow(ctx) {
    ctx.save();
    const glow = ctx.createRadialGradient(640, 510, 20, 640, 510, 430);
    glow.addColorStop(0, "rgba(126, 230, 205, 0.16)");
    glow.addColorStop(1, "rgba(126, 230, 205, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(210, 80, 860, 560);
    ctx.restore();
  }

  renderRockyTerrain(ctx) {
    ctx.save();
    ctx.fillStyle = "#102923";
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 585);
    ctx.lineTo(95, 548);
    ctx.lineTo(170, 574);
    ctx.lineTo(235, 520);
    ctx.lineTo(320, 612);
    ctx.lineTo(410, 552);
    ctx.lineTo(510, 620);
    ctx.lineTo(660, 535);
    ctx.lineTo(790, 610);
    ctx.lineTo(920, 540);
    ctx.lineTo(1035, 610);
    ctx.lineTo(1140, 535);
    ctx.lineTo(1280, 578);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#315046";
    for (let i = 0; i < 18; i += 1) {
      const x = 30 + i * 76;
      const y = 610 + (i % 4) * 18;
      ctx.beginPath();
      ctx.moveTo(x - 28, y);
      ctx.lineTo(x - 8, y - 18 - (i % 3) * 8);
      ctx.lineTo(x + 24, y - 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  renderSteamField(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(220, 255, 248, 0.16)";
    for (let i = 0; i < 24; i += 1) {
      const phase = (this.elapsed * (12 + (i % 5)) + i * 47) % 240;
      const x = (i * 71 + Math.sin(this.elapsed * 0.7 + i) * 18) % this.width;
      const y = 620 - phase;
      const radius = 7 + (i % 4) * 4;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderPressureIndicators(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 28, 32, 0.78)";
    ctx.fillRect(42, 40, 210, 52);
    ctx.strokeStyle = "rgba(111, 216, 197, 0.55)";
    ctx.strokeRect(42, 40, 210, 52);
    ctx.fillStyle = "#86cfc0";
    ctx.textAlign = "left";
    ctx.font = "700 14px Segoe UI";
    ctx.fillText("BASIN PRESSURE", 58, 61);
    ctx.fillStyle = "#5b8a82";
    ctx.fillRect(58, 70, 178, 8);
    ctx.fillStyle = "#73d8ca";
    ctx.fillRect(58, 70, 72, 8);
    ctx.restore();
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
    ctx.fillStyle = "#88ada4";
    ctx.font = "12px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillText(`PROGRESS  •  LEVEL ${this.unlockedLevel} UNLOCKED`, 40, 680);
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
