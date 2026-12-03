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
      c.colors.background, 1, (c.theme && c.theme.gridLine) || 0x24334b, 0.45);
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
      this.neonBurst(this.coin.x, this.coin.y);
      this.placeCoin();
    });
    this.physics.add.overlap(this.player, this.drones, () => this.finish('A drone caught you!'));
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
    this.input.keyboard.on('keydown-R', () => this.scene.restart());
    this.applyNeon();
  }

  // ---- Neon visual style (Option A). Visual only: never touches physics bodies. ----
  applyNeon() {
    const t = COIN_DASH.theme;
    this.neonFollowers = [];
    if (!t) return;
    this.hud.setColor(t.hudColor).setShadow(0, 0, t.hudGlow, 8, false, true);
    this.addNeonGlow(this.player, COIN_DASH.colors.player);
    this.drones.getChildren().forEach(d => this.addNeonGlow(d, COIN_DASH.colors.drone));
    // Coin: always a pulsing halo (scale tween on the halo only) + alpha pulse on the coin.
    const coinHalos = this.addNeonHalos(this.coin, COIN_DASH.colors.coin);
    const p = t.coinPulse;
    if (coinHalos.length) {
      this.tweens.add({ targets: coinHalos, scale: `*=${p.haloScale}`, duration: p.duration,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.tweens.add({ targets: this.coin, alpha: p.coinAlpha, duration: p.duration,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.createNeonBurst();
  }

  addNeonGlow(obj, color) {
    const g = COIN_DASH.theme.postFXGlow;
    const webgl = this.game.renderer.type === Phaser.WEBGL;
    if (webgl && obj.postFX && typeof obj.postFX.addGlow === 'function') {
      obj.postFX.addGlow(color, g.outerStrength, g.innerStrength, false, g.quality, g.distance);
      return [];
    }
    return this.addNeonHalos(obj, color);
  }

  addNeonHalos(obj, color) {
    const halos = [];
    COIN_DASH.theme.glowLayers.forEach(layer => {
      let halo;
      if (obj.type === 'Arc') {
        halo = this.add.circle(obj.x, obj.y, obj.radius, color, layer.alpha);
      } else {
        halo = this.add.rectangle(obj.x, obj.y, obj.width, obj.height, color, layer.alpha);
      }
      halo.setScale(layer.scale).setBlendMode(Phaser.BlendModes.ADD);
      if (this.children.moveBelow) this.children.moveBelow(halo, obj);
      this.neonFollowers.push({ target: obj, halo });
      halos.push(halo);
    });
    return halos;
  }

  syncNeon() {
    if (!this.neonFollowers) return;
    for (const f of this.neonFollowers) {
      if (!f.target.active || !f.halo.active) continue;
      f.halo.setPosition(f.target.x, f.target.y);
      f.halo.rotation = f.target.rotation;
      f.halo.visible = f.target.visible;
    }
  }

  createNeonBurst() {
    const b = COIN_DASH.theme.burst;
    if (!this.textures.exists(b.texture)) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1).fillCircle(4, 4, 4);
      g.generateTexture(b.texture, 8, 8);
      g.destroy();
    }
    this.neonEmitter = this.add.particles(0, 0, b.texture, {
      speed: { min: b.speedMin, max: b.speedMax },
      angle: { min: 0, max: 360 },
      lifespan: b.lifespan,
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: b.tints,
      blendMode: 'ADD',
      emitting: false
    });
  }

  neonBurst(x, y) {
    if (this.neonEmitter) this.neonEmitter.explode(COIN_DASH.theme.burst.count, x, y);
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
    this.syncNeon();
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
