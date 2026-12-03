// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x101c31, player: 0x71e8ce, coin: 0xffd166, drone: 0xff657a },
  difficulty: {
    levelSeconds: 15,       // a new level starts every N seconds of the round
    maxLevel: 3,            // level never goes above this
    speedStepPercent: 15,   // drones get +X% of droneSpeed per level above 1
    dronesPerLevel: 1,      // extra drones spawned at each level-up
    minSpawnDistance: 200,  // new drones spawn at least this far from the player (px)
    bestKey: 'coinDash.best' // localStorage key for the high score
  }
};
