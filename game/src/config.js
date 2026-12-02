// EMBER RUSH — tuning constants. One place for every number that shapes
// how the game feels, so a balance change never means hunting through code.

export const VIEW = {
  width: 960,
  height: 640,
};

export const PLAYER = {
  radius: 14,
  accel: 2600, // pixels per second squared while a key is held
  maxSpeed: 420,
  drag: 4.2, // how fast the ship slows when no key is held
  mouseEase: 10, // how fast the ship chases the pointer
  startLives: 3,
  invulnerableSeconds: 1.6,
  hitKnockback: 260,
};

export const SHARD = {
  radius: 16,
  baseSpeed: 95,
  speedPerWave: 16,
  baseSpawnEvery: 1.15, // seconds between spawns at wave 1
  spawnFloor: 0.34, // spawns never get faster than this
  spawnPerWave: 0.09, // seconds shaved off the interval each wave
  nearMissDistance: 46, // passing this close without a hit pays a bonus
  nearMissPoints: 25,
  maxAlive: 26,
};

export const EMBER = {
  radius: 10,
  basePoints: 10,
  hotPoints: 30, // embers in the risky top band are worth triple
  hotBandHeight: 200, // top of the screen is the risky band
  drift: 14, // gentle sideways wander, pixels per second
  lifeSeconds: 9, // an ember fades away after this long
  targetAlive: 5, // spawner keeps about this many on screen
  spawnEvery: 0.9,
};

export const NOVA = {
  radius: 14,
  points: 100,
  everySeconds: 14, // a golden nova ember appears about this often
  lifeSeconds: 4, // but it burns out fast — grab it or lose it
};

export const COMBO = {
  windowSeconds: 3.0, // pickups inside this window raise the multiplier
  maxMultiplier: 5,
  perPickup: 1,
};

export const WAVE = {
  // embers to collect before the next wave starts
  goalForWave: (wave) => 7 + wave * 2,
  bannerSeconds: 1.6,
};

export const COLORS = {
  backgroundTop: '#0b1030',
  backgroundBottom: '#05060f',
  ember: '#ffd166',
  emberHot: '#ff7b3d',
  nova: '#ffe66d',
  shardEdge: '#c86bfa',
  shardFill: '#2a1145',
  ship: '#7df9ff',
  shipFlame: '#ff9f1c',
  text: '#f4f6ff',
  textDim: '#9aa5c7',
  danger: '#ff4d6d',
};
