class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
    this.step = 0;
    this.isTyping = false;
    this.waitingForGiftAnimation = false;
    this.inFinalCard = false;
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(260, 0, 0, 0);

    this.add.image(width / 2, height / 2, 'bg_ending').setDisplaySize(width, height);

    const selected = this.registry.get('selectedCharacter');
    const gift = this.registry.get('giftCharacter');

    this.player = this.add.image(-20, height - 50, `char_${selected}_right`).setScale(2.3);
    this.partner = this.add.image(width - 56, height - 50, `char_${gift}_front`).setScale(2.3);

    this.renderInventoryHUD();
    this.createDialogUI();

    this.tweens.add({
      targets: this.player,
      x: width / 2 - 34,
      duration: 1000,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.dialogs = [
          'I brought something special for you...',
          'What is it?!'
        ];
        this.showDialog(this.dialogs[0]);
      }
    });

    this.input.on('pointerdown', () => this.advance());
    this.input.keyboard.on('keydown-ENTER', () => this.advance());
    this.input.keyboard.on('keydown-SPACE', () => this.advance());
  }

  createDialogUI() {
    const { width, height } = this.scale;
    this.dialogFrame = this.add.image(width / 2, height - 24, 'ui_dialog').setScale(0.95, 0.82);
    this.dialogSpeaker = this.add.text(20, height - 44, '', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#ffe599'
    });
    this.dialogText = this.add.text(20, height - 34, '', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ffffff',
      wordWrap: { width: 200 }
    });
  }

  renderInventoryHUD() {
    const inventory = this.registry.get('inventory') || [];
    this.add.rectangle(120, 9, 232, 14, 0x000000, 0.55).setStrokeStyle(1, 0xffffff, 0.5);
    this.add.text(8, 3, 'GIFTS', { fontFamily: 'monospace', fontSize: '7px', color: '#ffe599' });
    inventory.forEach((itemId, i) => {
      this.add.image(48 + i * 24, 9, `item_${itemId}`).setScale(0.9);
    });
  }

  showDialog(text, speaker = null) {
    this.isTyping = true;
    this.currentText = text;
    this.dialogText.setText('');
    this.dialogSpeaker.setText(speaker || (this.step % 2 === 0 ? 'You' : this.registry.get('giftCharacter').toUpperCase()));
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

  advance() {
    if (!this.dialogs || this.inFinalCard) {
      if (this.inFinalCard) {
        this.scene.start('TitleScene');
      }
      return;
    }

    if (this.waitingForGiftAnimation) return;

    if (this.isTyping) {
      this.typeEvent.remove();
      this.dialogText.setText(this.currentText);
      this.isTyping = false;
      return;
    }

    if (this.step === 0) {
      this.step = 1;
      this.showDialog(this.dialogs[1]);
      return;
    }

    if (this.step === 1) {
      this.step = 2;
      this.startGiftSequence();
      return;
    }

    if (this.step === 3) {
      this.step = 4;
      this.showDialog('You deserve all of it and more.', 'You');
      return;
    }

    if (this.step === 4) {
      this.showFinalCard();
    }
  }

  startGiftSequence() {
    this.waitingForGiftAnimation = true;
    this.dialogSpeaker.setText('');
    this.dialogText.setText('');

    const inventory = this.registry.get('inventory') || [];
    let delay = 0;

    inventory.forEach((itemId) => {
      this.time.delayedCall(delay, () => {
        const item = this.add.image(this.player.x + 10, this.player.y - 26, `item_${itemId}_large`).setScale(1.1).setAlpha(0);
        this.tweens.add({
          targets: item,
          alpha: 1,
          y: item.y - 12,
          duration: 200,
          yoyo: false,
          onComplete: () => {
            this.tweens.add({
              targets: item,
              x: this.partner.x - 8,
              y: this.partner.y - 24,
              alpha: 0,
              duration: 600,
              ease: 'Sine.InOut',
              onComplete: () => item.destroy()
            });
          }
        });
      });
      delay += 800;
    });

    this.time.delayedCall(delay + 120, () => this.showHearts());
  }

  showHearts() {
    const y = this.partner.y - 44;
    const positions = [this.partner.x - 10, this.partner.x + 10, this.partner.x + 30];
    const frames = [0, 1, 2];

    const hearts = [];
    positions.forEach((x, i) => {
      const heart = this.add.sprite(x, y, 'ui_hearts16', frames[i]).setScale(0).setOrigin(0.5, 0.5);
      hearts.push(heart);
      this.time.delayedCall(i * 500, () => {
        this.tweens.add({
          targets: heart,
          scale: 1.2,
          duration: 260,
          ease: 'Back.Out'
        });
      });
    });

    this.time.delayedCall(1700, () => {
      this.tweens.add({
        targets: hearts,
        y: '-=2',
        scale: 1.28,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut'
      });
      this.step = 3;
      this.waitingForGiftAnimation = false;
      this.showDialog('This is the sweetest thing ever... 💕', this.registry.get('giftCharacter').toUpperCase());
    });
  }

  showFinalCard() {
    this.inFinalCard = true;
    const { width, height } = this.scale;
    this.cameras.main.fadeOut(650, 0, 0, 0);
    this.time.delayedCall(700, () => {
      this.cameras.main.fadeIn(360, 0, 0, 0);
      this.children.removeAll();
      this.add.rectangle(width / 2, height / 2, width, height, 0x000000);
      this.add.image(width / 2, height / 2 - 18, 'ui_logo').setScale(0.95);
      this.add.text(width / 2, height / 2 + 20, 'Made with ❤️ for you', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffe599'
      }).setOrigin(0.5);

      const restart = this.add.text(width / 2, height - 20, 'TAP TO PLAY AGAIN', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffffff'
      }).setOrigin(0.5);

      this.tweens.add({ targets: restart, alpha: 0.2, duration: 520, yoyo: true, repeat: -1 });
    });
  }
}

window.EndingScene = EndingScene;
