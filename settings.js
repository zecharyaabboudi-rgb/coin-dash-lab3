// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x07021a, player: 0x00f0ff, coin: 0xfff200, drone: 0xff2bd6 }
};

// Visual style "Neon" (Option A). Pure visuals: nothing here changes gameplay.
COIN_DASH.theme = {
  name: 'neon',
  gridLine: 0x3b1f73,
  hudColor: '#e8fdff',
  hudGlow: '#00f0ff',
  glowLayers: [ // halo rings drawn behind player/drones/coin when postFX glow is unavailable
    { scale: 1.6, alpha: 0.28 },
    { scale: 2.3, alpha: 0.12 }
  ],
  postFXGlow: { outerStrength: 4, innerStrength: 0, quality: 0.1, distance: 10 },
  coinPulse: { haloScale: 1.35, coinAlpha: 0.75, duration: 550 },
  burst: {
    texture: 'neonSpark',
    count: 22,
    speedMin: 70,
    speedMax: 240,
    lifespan: 480,
    tints: [0x00f0ff, 0xff2bd6, 0xfff200, 0xffffff]
  }
};
