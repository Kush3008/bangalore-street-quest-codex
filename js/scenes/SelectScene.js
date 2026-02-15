class SelectScene extends Phaser.Scene {
  constructor() {
    super('SelectScene');
    this.options = ['kush', 'manna'];
    this.selectedIndex = 0;
    this.locked = false;
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(220, 0, 0, 0);
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1d2b);

    this.add.image(width / 2, 24, 'ui_dialog').setScale(0.9, 0.72);
    this.add.text(width / 2, 25, 'Choose your character', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.cards = this.options.map((id, i) => {
      const x = i === 0 ? width * 0.3 : width * 0.7;
      const container = this.add.container(x, height / 2 + 8);
      const glow = this.add.rectangle(0, 0, 62, 74, 0x111111).setStrokeStyle(1, 0xffffff);
      const label = this.add.text(0, -34, window.GameData.characters[id].name, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffe599'
      }).setOrigin(0.5);
      const sprite = this.add.image(0, -1, `char_${id}_front`).setScale(2.1);
      container.add([glow, sprite, label]);

      glow.setInteractive({ useHandCursor: true })
        .on('pointerover', () => {
          if (!this.locked) {
            this.selectedIndex = i;
            this.updateSelection();
          }
        })
        .on('pointerdown', () => this.confirmSelection(i));

      return { container, glow };
    });

    this.add.text(width / 2, height - 14, 'Tap character or use Left/Right + Enter', {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: '#d9d9d9'
    }).setOrigin(0.5);

    this.updateSelection();

    this.input.keyboard.on('keydown-LEFT', () => {
      if (this.locked) return;
      this.selectedIndex = 0;
      this.updateSelection();
    });
    this.input.keyboard.on('keydown-RIGHT', () => {
      if (this.locked) return;
      this.selectedIndex = 1;
      this.updateSelection();
    });
    this.input.keyboard.on('keydown-ENTER', () => {
      if (this.locked) return;
      this.confirmSelection(this.selectedIndex);
    });
  }

  updateSelection() {
    this.cards.forEach((card, i) => {
      const active = i === this.selectedIndex;
      card.glow.setStrokeStyle(2, active ? 0xffe599 : 0xffffff);
      this.tweens.killTweensOf(card.container);
      this.tweens.add({
        targets: card.container,
        scale: active ? 1.08 : 1,
        duration: 130,
        ease: 'Sine.out'
      });
    });
  }

  confirmSelection(index) {
    if (this.locked) return;
    this.locked = true;
    const selectedCharacter = this.options[index];
    const giftCharacter = this.options[index === 0 ? 1 : 0];

    this.registry.set('selectedCharacter', selectedCharacter);
    this.registry.set('giftCharacter', giftCharacter);
    this.registry.set('inventory', []);

    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.time.delayedCall(220, () => this.scene.start('LocationScene', { locationIndex: 0 }));
  }
}

window.SelectScene = SelectScene;
