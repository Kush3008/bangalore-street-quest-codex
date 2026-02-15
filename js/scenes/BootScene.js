class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x101820);
    const box = this.add.rectangle(width / 2, height / 2, 164, 14, 0x000000).setStrokeStyle(1, 0xffffff);
    const bar = this.add.rectangle(width / 2 - 78, height / 2, 0, 8, 0xffd966).setOrigin(0, 0.5);
    const label = this.add.text(width / 2, height / 2 - 18, 'LOADING...', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.load.on('progress', (v) => {
      bar.width = 156 * v;
      label.setText(`LOADING... ${Math.floor(v * 100)}%`);
    });

    this.load.on('complete', () => {
      box.destroy();
      bar.destroy();
      label.destroy();
      this.processSpriteSheets();
      this.scene.start('TitleScene');
    });

    this.load.image('ui_logo', `assets/ui/${window.GameData.ui.logo}`);
    this.load.image('ui_dialog', `assets/ui/${window.GameData.ui.dialogFrame}`);
    this.load.image('ui_dialog_alt', `assets/ui/${window.GameData.ui.dialogFrameAlt}`);
    this.load.image('ui_popup', `assets/ui/${window.GameData.ui.itemPopupFrame}`);
    this.load.spritesheet('ui_hearts16', `assets/ui/${window.GameData.ui.hearts16}`, {
      frameWidth: 16,
      frameHeight: 28
    });
    this.load.spritesheet('ui_hearts8', `assets/ui/${window.GameData.ui.hearts8}`, {
      frameWidth: 8,
      frameHeight: 28
    });

    Object.entries(window.GameData.characters).forEach(([id, c]) => {
      this.load.image(`raw_char_${id}`, `assets/characters/${c.source}`);
    });

    window.GameData.locations.forEach((loc) => {
      this.load.image(`bg_${loc.id}`, `assets/locations/${loc.bg}`);
      this.load.image(`raw_item_${loc.itemId}`, `assets/items/${loc.itemSource}`);
    });
    this.load.image('bg_ending', `assets/locations/${window.GameData.ending.bg}`);
  }

  processSpriteSheets() {
    Object.keys(window.GameData.characters).forEach((id) => {
      const image = this.textures.get(`raw_char_${id}`).getSourceImage();
      const frameWidth = Math.floor(image.width / 4);
      ['front', 'back', 'left', 'right'].forEach((pose, i) => {
        this.makeTransparentTexture(`char_${id}_${pose}`, image, {
          x: i * frameWidth,
          y: 0,
          w: frameWidth,
          h: image.height,
          targetW: 24,
          targetH: 32
        });
      });
      this.makeTransparentTexture(`char_${id}_full`, image, {
        x: 0,
        y: 0,
        w: image.width,
        h: image.height,
        targetW: 24,
        targetH: 32
      });
    });

    window.GameData.locations.forEach((loc) => {
      const image = this.textures.get(`raw_item_${loc.itemId}`).getSourceImage();
      const bounds = this.findNonBlackBounds(image);
      this.makeTransparentTexture(`item_${loc.itemId}`, image, {
        ...bounds,
        targetW: 20,
        targetH: 20
      });
      this.makeTransparentTexture(`item_${loc.itemId}_large`, image, {
        ...bounds,
        targetW: 28,
        targetH: 28
      });
    });
  }

  findNonBlackBounds(image) {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const data = ctx.getImageData(0, 0, image.width, image.height).data;
    let minX = image.width;
    let minY = image.height;
    let maxX = 0;
    let maxY = 0;

    for (let y = 0; y < image.height; y += 1) {
      for (let x = 0; x < image.width; x += 1) {
        const idx = (y * image.width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        const nonBlack = (r > 8 || g > 8 || b > 8) && a > 0;
        if (nonBlack) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (minX > maxX || minY > maxY) {
      return { x: 0, y: 0, w: image.width, h: image.height };
    }

    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  }

  makeTransparentTexture(key, image, { x, y, w, h, targetW, targetH }) {
    if (this.textures.exists(key)) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, x, y, w, h, 0, 0, targetW, targetH);

    const imgData = ctx.getImageData(0, 0, targetW, targetH);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] < 8 && d[i + 1] < 8 && d[i + 2] < 8) {
        d[i + 3] = 0;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    this.textures.addCanvas(key, canvas);
  }
}

window.BootScene = BootScene;
