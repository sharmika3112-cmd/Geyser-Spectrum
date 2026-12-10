"use strict";

class Spectroscope {
  constructor() {
    this.selectedBand = 0;
  }

  setBand(index) {
    this.selectedBand = Math.max(0, Math.min(5, index));
  }
}

window.Spectroscope = Spectroscope;
