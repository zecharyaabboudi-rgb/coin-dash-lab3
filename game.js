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
    this.setupPowerups();
    this.setupRetroTheme();
    this.setupDifficulty();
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
    // Use the physics bodies (what actually ended the round), not display bounds.
    if (!this.physics.overlap(this.player, this.drones)) return;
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
    const direction = new Phaser.Math.Vector2(dx, dy).normalize().scale(COIN_DASH.playerSpeed * this.speedFactor());
    this.player.body.setVelocity(direction.x, direction.y);
    this.updatePowerups();
    const seconds = Math.max(0, Math.ceil((this.deadline - this.time.now) / 1000));
    this.hud.setText(`Coins: ${this.score}     Time: ${seconds}s${this.boostHudText()}`);
    this.updateDifficulty();
    if (seconds === 0) this.finish('Time is up!');
  }

  finish(reason) {
    if (this.finished) return;
    this.finished = true;
    this.physics.pause();
    this.stopPowerups();
    const c = COIN_DASH;
    this.add.rectangle(c.width / 2, c.height / 2, 460, 150, 0x0a1120, 0.95);
    this.add.text(c.width / 2, c.height / 2,
      `${reason}\n${this.score} coins collected\nPress R to try again`,
      { font: '24px monospace', color: '#ffffff', align: 'center', lineSpacing: 12 }
    ).setOrigin(0.5);
    this.retroFinishPanel();
    this.finishDifficulty();
  }

  // ---- Power-ups (option B): speed boost + coin magnet ----
  setupPowerups() {
    const p = COIN_DASH.powerups;
    this.pickup = null;
    this.boostUntil = 0;
    this.lastTrailAt = 0;
    this.player.setDepth(2);
    this.powerupTimer = this.time.addEvent({
      delay: p.spawnEvery, loop: true, callback: () => this.spawnPickup()
    });
  }

  spawnPickup() {
    if (this.finished || this.pickup) return;
    const c = COIN_DASH;
    const p = c.powerups;
    let x, y, tries = 0;
    do {
      x = Phaser.Math.Between(30, c.width - 30);
      y = Phaser.Math.Between(75, c.height - 30);
      tries++;
    } while (tries < 50
      && Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < p.minSpawnDistance);
    const pickup = this.add.star(x, y, 5, 6, 14, p.color).setStrokeStyle(2, 0xffffff, 0.8);
    pickup.setDepth(1);
    this.tweens.add({ targets: pickup, angle: 360, duration: 1600, repeat: -1 });
    // Blink during the last 1.5 s so the player knows it is about to vanish.
    this.time.delayedCall(Math.max(0, p.lifetime - 1500), () => {
      if (this.pickup === pickup && !this.finished) {
        this.tweens.add({ targets: pickup, alpha: 0.2, duration: 150, yoyo: true, repeat: -1 });
      }
    });
    this.time.delayedCall(p.lifetime, () => {
      if (this.pickup === pickup) this.removePickup();
    });
    this.pickup = pickup;
  }

  removePickup() {
    if (!this.pickup) return;
    this.tweens.killTweensOf(this.pickup);
    this.pickup.destroy();
    this.pickup = null;
  }

  isBoosted() {
    return this.time.now < this.boostUntil;
  }

  speedFactor() {
    return this.isBoosted() ? COIN_DASH.powerups.speedMultiplier : 1;
  }

  boostHudText() {
    if (!this.isBoosted()) return '';
    return `     Boost: ${Math.ceil((this.boostUntil - this.time.now) / 1000)}s`;
  }

  updatePowerups() {
    const c = COIN_DASH;
    const p = c.powerups;
    const now = this.time.now;
    if (this.pickup && Phaser.Math.Distance.Between(this.player.x, this.player.y,
      this.pickup.x, this.pickup.y) < p.pickupRadius) {
      this.removePickup();
      this.boostUntil = now + p.duration;
    }
    if (!this.isBoosted()) {
      if (this.player.fillColor !== c.colors.player) this.player.setFillStyle(c.colors.player);
      return;
    }
    this.player.setFillStyle(p.boostColor);
    // Trail: short-lived fading ghosts behind the player.
    if (now - this.lastTrailAt >= p.trailEvery) {
      this.lastTrailAt = now;
      const ghost = this.add.rectangle(this.player.x, this.player.y, 20, 20, p.boostColor, 0.5);
      ghost.setDepth(1);
      this.tweens.add({
        targets: ghost, alpha: 0, scale: 0.4, duration: 280, onComplete: () => ghost.destroy()
      });
    }
    // Magnet: pull the coin toward the player when close enough.
    const dist = Phaser.Math.Distance.Between(this.coin.x, this.coin.y, this.player.x, this.player.y);
    if (dist > 0 && dist < p.magnetRadius) {
      const step = Math.min(dist, p.magnetPullSpeed * this.game.loop.delta / 1000);
      const x = this.coin.x + (this.player.x - this.coin.x) / dist * step;
      const y = this.coin.y + (this.player.y - this.coin.y) / dist * step;
      this.coin.setPosition(x, y);
      this.coin.body.reset(x, y);
    }
  }

  stopPowerups() {
    if (this.powerupTimer) this.powerupTimer.remove(false);
    this.powerupTimer = null;
    this.removePickup();
  }

  // --- Difficulty ramp + high score (feature/difficulty) ---
  setupDifficulty() {
    const c = COIN_DASH;
    this.level = 1;
    this.best = this.loadBest();
    this.levelHud = this.add.text(c.width - 18, 12, '',
      { font: '18px monospace', color: '#ffd166' }).setOrigin(1, 0);
    // Integration: match the retro HUD style when the theme is present.
    if (c.theme) {
      this.levelHud.setStyle({ fontFamily: c.theme.fontFamily, fontSize: c.theme.hudFontSize,
        fontStyle: 'bold', color: c.theme.hudColor }).setShadow(2, 2, c.theme.hudShadow, 0, false, true).setDepth(20);
    }
    this.refreshLevelHud();
  }

  updateDifficulty() {
    if (this.finished) return;
    const d = COIN_DASH.difficulty;
    const elapsed = COIN_DASH.roundSeconds * 1000 - (this.deadline - this.time.now);
    const level = Math.min(d.maxLevel, 1 + Math.floor(elapsed / (d.levelSeconds * 1000)));
    while (this.level < level) {
      this.level++;
      for (let i = 0; i < d.dronesPerLevel; i++) this.spawnDrone();
      this.applyDroneSpeed();
    }
    this.refreshLevelHud();
  }

  droneSpeedForLevel() {
    const d = COIN_DASH.difficulty;
    return COIN_DASH.droneSpeed * (1 + d.speedStepPercent / 100 * (this.level - 1));
  }

  applyDroneSpeed() {
    const speed = this.droneSpeedForLevel();
    this.drones.getChildren().forEach((drone) => {
      const v = drone.body.velocity;
      if (v.length() === 0) v.set(1, 1);
      v.normalize().scale(speed);
    });
  }

  spawnDrone() {
    const c = COIN_DASH;
    let x, y, tries = 0;
    do {
      x = Phaser.Math.Between(30, c.width - 30);
      y = Phaser.Math.Between(75, c.height - 30);
      tries++;
    } while (tries < 50 && Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y)
      < c.difficulty.minSpawnDistance);
    const drone = this.add.rectangle(x, y, 26, 26, c.colors.drone);
    if (c.theme) drone.setStrokeStyle(c.theme.outlineWidth, c.theme.outline); // match retro outlines
    this.drones.add(drone);
    drone.body.setCollideWorldBounds(true).setBounce(1, 1);
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const speed = this.droneSpeedForLevel();
    drone.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
  }

  refreshLevelHud() {
    this.levelHud.setText(`Level ${this.level}  Best: ${Math.max(this.best, this.score)}`);
  }

  loadBest() {
    try {
      const n = parseInt(window.localStorage.getItem(COIN_DASH.difficulty.bestKey), 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }

  saveBest(n) {
    try { window.localStorage.setItem(COIN_DASH.difficulty.bestKey, String(n)); } catch (e) { /* ignore */ }
  }

  finishDifficulty() {
    const c = COIN_DASH;
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest(this.score);
      this.add.text(c.width / 2, c.height / 2 + 95, 'New best!',
        { font: '24px monospace', color: '#ffd166' }).setOrigin(0.5);
    }
    this.refreshLevelHud();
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
