(() => {
  const config = {
    type: Phaser.CANVAS,
    parent: 'game-container',
    width: 240,
    height: 160,
    backgroundColor: '#000000',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true
    },
    scene: [
      window.BootScene,
      window.TitleScene,
      window.SelectScene,
      window.LocationScene,
      window.EndingScene
    ]
  };

  window.game = new Phaser.Game(config);
})();
