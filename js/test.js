"use strict";

window.GeyserSmokeTests = {
  run(game) {
    const sequences = [
      ["3"],
      ["2", "5"],
      ["1", "4", "3", "6"],
      ["2", "6", "1", "5", "3", "4", "5"],
      ["1", "6", "2", "5", "3", "4", "1", "3", "6", "2", "4", "5"]
    ];
    const results = [];

    sequences.forEach((keys, levelIndex) => {
      game.startLevel(levelIndex);
      keys.forEach((key) => {
        game.spectroscope.setBand(Number(key) - 1);
        game.tryMatch();
      });
      results.push({
        level: levelIndex + 1,
        state: game.state,
        locks: game.unlockedLocks,
        expectedLocks: game.level.targets.length,
        passed: game.state === "victory" && game.unlockedLocks === game.level.targets.length
      });
    });

    return results;
  }
};

window.addEventListener("load", () => {
  if (new URLSearchParams(window.location.search).get("test") === "1" && window.geyserGame) {
    window.smokeTestResults = window.GeyserSmokeTests.run(window.geyserGame);
  }
});
