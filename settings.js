// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x101c31, player: 0x71e8ce, coin: 0xffd166, drone: 0xff657a },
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
    color: 0x4dff6a,         // pickup colour
    boostColor: 0xb8ff6b,    // player fill while boosted
    trailEvery: 45           // ms between trail ghosts while boosted
  }
};
