// Keep tuning separate from game behaviour so features can be developed independently.
window.COIN_DASH = {
  width: 800,
  height: 500,
  roundSeconds: 45,
  playerSpeed: 240,
  droneSpeed: 105,
  droneCount: 3,
  colors: { background: 0x0b1a0b, player: 0x39ff6a, coin: 0xffb000, drone: 0xff4040 },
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
  }
};
