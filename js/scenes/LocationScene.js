class LocationScene extends Phaser.Scene {
  constructor() {
    super('LocationScene');
    this.phase = 'dialog';
    this.locked = false;
  }

  init(data) {
    this.locationIndex = data.locationIndex || 0;
    this.location = window.GameData.locations[this.locationIndex];
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(220, 0, 0, 0);

    this.add.image(width / 2, height / 2, `bg_${this.location.id}`).setDisplaySize(width, height);

    const selected = this.registry.get('selectedCharacter');
    this.player = this.add.image(width / 2, height - 42, `char_${selected}_front`).setScale(2.25);

    this.renderInventoryHUD();
    this.createDialogUI();
    this.showDialogue(this.location.dialog);

    this.input.on('pointerdown', () => this.handleAdvance());
    this.input.keyboard.on('keydown-ENTER', () => this.handleAdvance());
    this.input.keyboard.on('keydown-SPACE', () => this.handleAdvance());
  }

  createDialogUI() {
    const { width, height } = this.scale;
    this.dialogFrame = this.add.image(width / 2, height - 24, 'ui_dialog').setScale(0.95, 0.82);
    this.dialogText = this.add.text(20, height - 35, '', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ffffff',
      wordWrap: { width: 200 }
    });

    this.popupContainer = this.add.container(width / 2, height / 2);
    const popupBg = this.add.image(0, 0, 'ui_popup');
    const popupItem = this.add.image(-23, -1, `item_${this.location.itemId}_large`);
    const popupText = this.add.text(-6, -6, `Got ${this.location.itemName}!`, {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: '#ffffff',
      wordWrap: { width: 48 }
    });
    this.popupContainer.add([popupBg, popupItem, popupText]);
    this.popupContainer.setVisible(false);
    this.popupContainer.setScale(0.7);
  }

  renderInventoryHUD() {
    const inventory = this.registry.get('inventory') || [];
    const bar = this.add.rectangle(120, 9, 232, 14, 0x000000, 0.55).setStrokeStyle(1, 0xffffff, 0.5);
    this.add.text(8, 3, 'BAG', {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: '#ffe599'
    });
    inventory.forEach((itemId, i) => {
      this.add.image(48 + i * 24, 9, `item_${itemId}`).setScale(0.9);
    });
  }

  showDialogue(text) {
    this.isTyping = true;
    this.dialogText.setText('');
    let idx = 0;
    this.typeEvent = this.time.addEvent({
      delay: 30,
      repeat: text.length - 1,
      callback: () => {
        this.dialogText.text += text[idx];
        idx += 1;
        if (idx >= text.length) {
          this.isTyping = false;
        }
      }
    });
  }

  handleAdvance() {
    if (this.locked) {
      return;
    }

    if (this.isTyping) {
      this.typeEvent.remove();
      this.dialogText.setText(this.location.dialog);
      this.isTyping = false;
      return;
    }

    if (this.phase === 'dialog') {
      this.phase = 'popup';
      this.dialogFrame.setVisible(false);
      this.dialogText.setVisible(false);
      this.popupContainer.setVisible(true);
      this.tweens.add({
        targets: this.popupContainer,
        scale: 1,
        duration: 220,
        ease: 'Back.Out'
      });
      return;
    }

    if (this.phase === 'popup') {
      const inventory = [...(this.registry.get('inventory') || [])];
      if (!inventory.includes(this.location.itemId)) {
        inventory.push(this.location.itemId);
        this.registry.set('inventory', inventory);
      }
      this.phase = 'done';
      this.locked = true;
      this.cameras.main.fadeOut(260, 0, 0, 0);
      this.time.delayedCall(280, () => {
        if (this.locationIndex < window.GameData.locations.length - 1) {
          this.scene.start('LocationScene', { locationIndex: this.locationIndex + 1 });
        } else {
          this.scene.start('EndingScene');
        }
      });
    }
  }
}

window.LocationScene = LocationScene;
