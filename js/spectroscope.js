"use strict";

class Spectroscope {
  constructor() {
    this.selectedBand = 0;
    this.unitId = 1;
    this.dispersion = 0;
    this.bands = [
      { name: "INFRARED", color: "#ef4b68", wavelength: 700 },
      { name: "RED", color: "#ff7657", wavelength: 620 },
      { name: "YELLOW", color: "#f2d16b", wavelength: 580 },
      { name: "GREEN", color: "#63dda7", wavelength: 530 },
      { name: "CYAN", color: "#58d7df", wavelength: 490 },
      { name: "VIOLET", color: "#9f73df", wavelength: 420 }
    ];
  }

  setBand(index) {
    this.selectedBand = Math.max(0, Math.min(this.bands.length - 1, index));
  }

  shift(direction) {
    this.setBand(this.selectedBand + direction);
  }

  adjustDispersion(amount) {
    this.dispersion = Math.max(-100, Math.min(100, this.dispersion + amount));
  }

  selectUnit(unitId) {
    this.unitId = Math.max(1, unitId);
  }

  getBand() {
    return this.bands[this.selectedBand];
  }
}

window.Spectroscope = Spectroscope;
