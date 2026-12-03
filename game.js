/* global Phaser, COIN_DASH */
class CoinDash extends Phaser.Scene {
  constructor() { super('CoinDash'); }

  create() {
    const c = COIN_DASH;
    this.score = 0;
    this.finished = false;
    this.deadline = this.time.now + c.roundSeconds * 1000;
    this.physics.world.setBounds(0, 44, c.width, c.height - 44);
    this.add.grid(c.width / 2, c.height / 2, c.width, c.height, 40, 40,
      c.colors.background, 1, 0x24334b, 0.45);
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
    this.physics.add.overlap(this.player, this.drones, (p, drone) => this.onDroneHit(drone));
    this.setupPowerups();
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
    this.input.keyboard.on('keydown-R', () => this.scene.restart());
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
    if (this.finished) return;
    const dx = Number(this.cursors.right.isDown || this.keys.D.isDown)
      - Number(this.cursors.left.isDown || this.keys.A.isDown);
    const dy = Number(this.cursors.down.isDown || this.keys.S.isDown)
      - Number(this.cursors.up.isDown || this.keys.W.isDown);
    const direction = new Phaser.Math.Vector2(dx, dy).normalize().scale(COIN_DASH.playerSpeed);
    this.player.body.setVelocity(direction.x, direction.y);
    const seconds = Math.max(0, Math.ceil((this.deadline - this.time.now) / 1000));
    this.hud.setText(`Coins: ${this.score}                       Time: ${seconds}s${this.shieldHud()}`);
    this.updatePowerups();
    if (seconds === 0) this.finish('Time is up!');
  }

  setupPowerups() {
    const p = COIN_DASH.powerups;
    this.shieldUntil = 0;
    this.pickup = null;
    this.pickupExpire = null;
    this.shieldRing = this.add.circle(this.player.x, this.player.y, 21)
      .setStrokeStyle(3, p.color).setVisible(false);
    this.powerupTimer = this.time.addEvent({
      delay: p.spawnIntervalMs, loop: true, callback: () => this.spawnPickup()
    });
  }

  spawnPickup() {
    if (this.finished || this.pickup) return;
    const c = COIN_DASH, p = c.powerups;
    let x, y, tries = 0;
    do {
      x = Phaser.Math.Between(30, c.width - 30);
      y = Phaser.Math.Between(75, c.height - 30);
    } while (++tries < 50 &&
      Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < p.minSpawnDistance);
    const r = p.pickupRadius, pts = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i;
      pts.push(r + Math.cos(a) * r, r * Math.sin(Math.PI / 3) + Math.sin(a) * r);
    }
    this.pickup = this.add.polygon(x, y, pts, p.color).setStrokeStyle(2, 0xffffff);
    this.tweens.add({ targets: this.pickup, angle: 360, duration: 2000, repeat: -1 });
    this.pickupExpire = this.time.delayedCall(p.pickupLifetimeMs, () => this.removePickup());
  }

  removePickup() {
    if (this.pickupExpire) this.pickupExpire.remove();
    this.pickupExpire = null;
    if (this.pickup) this.pickup.destroy();
    this.pickup = null;
  }

  isShielded() {
    return this.time.now < this.shieldUntil;
  }

  onDroneHit(drone) {
    if (this.finished) return;
    if (!this.isShielded()) {
      this.finish('A drone caught you!');
      return;
    }
    // Shield absorbs the hit: push the drone away from the player.
    const away = new Phaser.Math.Vector2(drone.x - this.player.x, drone.y - this.player.y);
    if (away.lengthSq() === 0) away.set(1, 0);
    away.normalize().scale(COIN_DASH.droneSpeed);
    drone.body.setVelocity(away.x, away.y);
  }

  updatePowerups() {
    if (this.pickup && Phaser.Math.Distance.Between(this.pickup.x, this.pickup.y,
      this.player.x, this.player.y) < COIN_DASH.powerups.pickupRadius + 14) {
      this.removePickup();
      this.shieldUntil = this.time.now + COIN_DASH.powerups.shieldDurationMs;
    }
    const left = this.shieldUntil - this.time.now;
    this.shieldRing.setPosition(this.player.x, this.player.y);
    // Blink during the last 1.5 s so the player knows it is about to run out.
    this.shieldRing.setVisible(left > 0 && (left > 1500 || Math.floor(left / 150) % 2 === 0));
  }

  shieldHud() {
    const left = this.shieldUntil - this.time.now;
    return left > 0 ? `   Shield: ${Math.ceil(left / 1000)}s` : '';
  }

  finish(reason) {
    if (this.finished) return;
    this.finished = true;
    this.physics.pause();
    if (this.powerupTimer) this.powerupTimer.remove();
    const c = COIN_DASH;
    this.add.rectangle(c.width / 2, c.height / 2, 460, 150, 0x0a1120, 0.95);
    this.add.text(c.width / 2, c.height / 2,
      `${reason}\n${this.score} coins collected\nPress R to try again`,
      { font: '24px monospace', color: '#ffffff', align: 'center', lineSpacing: 12 }
    ).setOrigin(0.5);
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
