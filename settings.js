// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x101c31, player: 0x71e8ce, coin: 0xffd166, drone: 0xff657a },
  powerups: {
    spawnIntervalMs: 10000,   // a shield pickup appears this often
    pickupLifetimeMs: 6000,   // pickup vanishes if not taken in time
    shieldDurationMs: 5000,   // how long the shield protects the player
    pickupRadius: 12,         // size of the hexagon pickup
    minSpawnDistance: 150,    // keep pickups this far from the player
    color: 0x4da6ff           // shield pickup and ring colour
  }
};
