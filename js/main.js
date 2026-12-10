"use strict";

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const game = new window.GeyserGame(canvas);
  window.geyserGame = game;
  game.start();
});
