class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(220, 0, 0, 0);

    this.add.rectangle(width / 2, height / 2, width, height, 0x000000);

    this.add.image(width / 2, height / 2 - 16, 'ui_logo').setScale(0.95);

    const startText = this.add.text(width / 2, height - 38, 'TAP TO START', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0.15,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    const begin = () => {
      this.input.keyboard.off('keydown-ENTER', begin);
      this.input.off('pointerdown', begin);
      this.cameras.main.fadeOut(220, 0, 0, 0);
      this.time.delayedCall(220, () => this.scene.start('SelectScene'));
    };

    this.input.once('pointerdown', begin);
    this.input.keyboard.once('keydown-ENTER', begin);
  }
}

window.TitleScene = TitleScene;
