// EMBER RUSH — entry point. Finds the canvas, boots the game, and says
// hello in the console so a player opening devtools sees it is alive.

import { bootGame } from './game.js';

const canvas = document.getElementById('game');
if (!canvas) {
  throw new Error('EMBER RUSH: no <canvas id="game"> on the page.');
}

const game = bootGame(canvas);
window.__emberRushGame = game;

console.log(
  '%cEMBER RUSH%c  Catch embers, dodge shards. WASD / arrows / mouse to fly, Enter to start.',
  'background:#ffd166;color:#1a1206;font-weight:bold;padding:2px 6px;border-radius:3px',
  'color:#9aa5c7',
);
