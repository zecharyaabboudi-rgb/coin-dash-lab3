/* global Phaser, COIN_DASH */
class CoinDash extends Phaser.Scene {
  constructor() { super('CoinDash'); }

  create() {
    this.cameras.main.resetFX();
    const c = COIN_DASH;
    this.score = 0;
    this.finished = false;
    this.deadline = this.time.now + c.roundSeconds * 1000;
    this.physics.world.setBounds(0, 44, c.width, c.height - 44);
    this.add.grid(c.width / 2, c.height / 2, c.width, c.height, 40, 40,
      c.colors.background, 1, c.theme.gridLine, c.theme.gridAlpha);
    this.hud = this.add.text(18, 12, '', { font: '18px monospace', color: '#ffffff' });
    this.player = this.add.rectangle(c.width / 2, c.height / 2, 24, 24, c.colors.player);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    this.coin = this.add.circle(100, 100, 9, c.colors.coin);
    this.physics.add.existing(this.coin);
    this.coin.body.setCircle(9);
    this.placeCoin();
    this.drones = this.physics.add.group();
    for (let i = 0; i < c.droneCount; i++) {
      const drone = this.add.rectangle(90 + i * 270, 100, 26, 26, c.colors.drone);
      this.drones.add(drone);
      drone.body.setCollideWorldBounds(true).setBounce(1, 1);
      const angle = (35 + i * 105) * Math.PI / 180;
      drone.body.setVelocity(Math.cos(angle) * c.droneSpeed, Math.sin(angle) * c.droneSpeed);
    }
    this.physics.add.overlap(this.player, this.coin, () => {
      if (this.finished) return;
      this.score++;
      this.placeCoin();
    });
    this.physics.add.overlap(this.player, this.drones, () => this.finish('A drone caught you!'));
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
    this.input.keyboard.on('keydown-R', () => this.scene.restart());
    this.setupRetroTheme();
  }

  // Retro arcade look: chunky outlines, amber monospace HUD, scanlines, hit/coin effects.
  setupRetroTheme() {
    const c = COIN_DASH, t = c.theme;
    this.fxLastScore = this.score;
    this.fxHitDone = false;
    this.player.setStrokeStyle(t.outlineWidth, t.outline);
    this.coin.setStrokeStyle(t.outlineWidth, t.outline);
    this.drones.getChildren().forEach((d) => d.setStrokeStyle(t.outlineWidth, t.outline));
    this.hud.setStyle({ fontFamily: t.fontFamily, fontSize: t.hudFontSize, fontStyle: 'bold', color: t.hudColor })
      .setShadow(2, 2, t.hudShadow, 0, false, true).setDepth(20);
    if (t.scanlines) {
      const g = this.add.graphics().setDepth(10);
      g.fillStyle(t.scanlineColor, t.scanlineAlpha);
      for (let y = 0; y < c.height; y += t.scanlineGap) g.fillRect(0, y, c.width, 1);
    }
  }

  // Runs once when the round ends: shake + red flash only if the player is touching a drone.
  retroHitFx() {
    this.fxHitDone = true;
    const p = this.player.getBounds();
    const hit = this.drones.getChildren().some((d) =>
      Phaser.Geom.Intersects.RectangleToRectangle(p, d.getBounds()));
    if (!hit) return;
    const t = COIN_DASH.theme, rgb = t.hitFlashRGB;
    this.cameras.main.shake(t.hitShakeMs, t.hitShakeIntensity);
    this.cameras.main.flash(t.hitFlashMs, rgb[0], rgb[1], rgb[2]);
  }

  retroUpdateFx() {
    if (this.score > this.fxLastScore) this.retroFloatText(this.player.x, this.player.y - 18);
    this.fxLastScore = this.score;
    if (this.finished && !this.fxHitDone) this.retroHitFx();
  }

  retroFloatText(x, y) {
    const t = COIN_DASH.theme;
    const txt = this.add.text(x, y, t.floatText, { fontFamily: t.fontFamily, fontSize: '18px', fontStyle: 'bold', color: t.floatColor })
      .setOrigin(0.5).setDepth(15);
    this.tweens.add({
      targets: txt, y: y - t.floatRise, alpha: 0, duration: t.floatMs, ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy()
    });
  }

  retroFinishPanel() {
    const c = COIN_DASH, t = c.theme;
    this.add.rectangle(c.width / 2, c.height / 2, 460, 150)
      .setStrokeStyle(t.panelBorderWidth, t.panelBorder);
  }

  placeCoin() {
    const c = COIN_DASH;
    // Avoid spawning the next coin directly underneath the player.
    let x, y;
    do {
      x = Phaser.Math.Between(25, c.width - 25);
      y = Phaser.Math.Between(70, c.height - 25);
    } while (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < 60);
    this.coin.setPosition(x, y);
    this.coin.body.reset(x, y);
  }

  update() {
    this.retroUpdateFx();
    if (this.finished) return;
    const dx = Number(this.cursors.right.isDown || this.keys.D.isDown)
      - Number(this.cursors.left.isDown || this.keys.A.isDown);
    const dy = Number(this.cursors.down.isDown || this.keys.S.isDown)
      - Number(this.cursors.up.isDown || this.keys.W.isDown);
    const direction = new Phaser.Math.Vector2(dx, dy).normalize().scale(COIN_DASH.playerSpeed);
    this.player.body.setVelocity(direction.x, direction.y);
    const seconds = Math.max(0, Math.ceil((this.deadline - this.time.now) / 1000));
    this.hud.setText(`Coins: ${this.score}                       Time: ${seconds}s`);
    if (seconds === 0) this.finish('Time is up!');
  }

  finish(reason) {
    if (this.finished) return;
    this.finished = true;
    this.physics.pause();
    const c = COIN_DASH;
    this.add.rectangle(c.width / 2, c.height / 2, 460, 150, 0x0a1120, 0.95);
    this.add.text(c.width / 2, c.height / 2,
      `${reason}\n${this.score} coins collected\nPress R to try again`,
      { font: '24px monospace', color: '#ffffff', align: 'center', lineSpacing: 12 }
    ).setOrigin(0.5);
    this.retroFinishPanel();
  }
}
window.coinDashGame = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: COIN_DASH.width,
  height: COIN_DASH.height,
  backgroundColor: COIN_DASH.colors.background,
  physics: { default: 'arcade', arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_HORIZONTALLY },
  scene: CoinDash
});
