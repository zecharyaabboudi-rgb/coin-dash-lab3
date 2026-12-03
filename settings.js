// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x0b1a0b, player: 0x39ff6a, coin: 0xffb000, drone: 0xff4040 },
  // Option B power-up: speed boost + coin magnet. Times are in milliseconds.
  powerups: {
    spawnEvery: 10000,       // a new pickup appears this often
    lifetime: 6000,          // pickup vanishes if not taken within this time
    minSpawnDistance: 140,   // pickups spawn at least this far from the player
    pickupRadius: 22,        // how close the player must get to take it
    duration: 5000,          // boost length
    speedMultiplier: 1.6,    // player speed factor while boosted
    magnetRadius: 150,       // coin is pulled when within this distance
    magnetPullSpeed: 320,    // coin pull speed in px/s
    color: 0x3ee8ff,         // pickup colour (cyan, to stand out on the green retro theme)
    boostColor: 0x9ff4ff,    // player fill while boosted (cyan, not the theme's green)
    trailEvery: 45           // ms between trail ghosts while boosted
  },
  // Visual style only (Option B: retro arcade / CRT). No gameplay values here.
  theme: {
    gridLine: 0x1f5a2a, gridAlpha: 0.55,
    outline: 0x061006, outlineWidth: 3,
    fontFamily: '"Courier New", monospace', hudFontSize: '18px', hudColor: '#ffb000', hudShadow: '#3a2600',
    panelBorder: 0xffb000, panelBorderWidth: 4,
    hitShakeMs: 280, hitShakeIntensity: 0.012,
    hitFlashMs: 220, hitFlashRGB: [255, 40, 40],
    floatText: '+1', floatColor: '#ffb000',
    floatRise: 34, floatMs: 600,
    scanlines: true, scanlineGap: 3, scanlineColor: 0x000000, scanlineAlpha: 0.18
  },
  difficulty: {
    levelSeconds: 15,       // a new level starts every N seconds of the round
    maxLevel: 3,            // level never goes above this
    speedStepPercent: 15,   // drones get +X% of droneSpeed per level above 1
    dronesPerLevel: 1,      // extra drones spawned at each level-up
    minSpawnDistance: 200,  // new drones spawn at least this far from the player (px)
    bestKey: 'coinDash.best' // localStorage key for the high score
  }
};
