"use strict";

window.GeyserLevels = {
  list: [
    { id: 1, name: "FIRST LIGHT", subtitle: "Calm guided basin", timeLimit: 180, targets: [1], patterns: [[2]], stations: 1, pressureCycle: 28, comboRequired: 1 },
    { id: 2, name: "SPLIT SPECTRUM", subtitle: "Dual-lane basin", timeLimit: 150, targets: [1, 2], patterns: [[1], [4]], stations: 2, pressureCycle: 24, comboRequired: 2 },
    { id: 3, name: "THERMAL CROSSROADS", subtitle: "Three station crossroads", timeLimit: 135, targets: [1, 2, 3], patterns: [[0, 3], [2], [5]], stations: 3, pressureCycle: 20, comboRequired: 3 },
    { id: 4, name: "PRESSURE CASCADE", subtitle: "Fast pressure basin", timeLimit: 120, targets: [1, 2, 3, 4], patterns: [[1, 5], [0, 4], [2, 3], [4]], stations: 4, pressureCycle: 15, comboRequired: 4 },
    { id: 5, name: "THE FINAL SPECTRUM", subtitle: "Final stabilization basin", timeLimit: 150, targets: [1, 2, 3, 4, 5], patterns: [[0, 5], [1, 4], [2, 3], [0, 2, 5], [1, 3, 4]], stations: 5, pressureCycle: 12, comboRequired: 5 }
  ]
};
