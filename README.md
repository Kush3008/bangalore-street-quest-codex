# Bangalore Street Collectathon

A GBA-style pixel-art collectathon mini-adventure built in **Phaser 3**. Choose Kush or Manna, collect six iconic Bangalore goodies, and deliver them at a lake picnic ending with a three-heart emotional finale.

## Run (Web)

No build tooling required.

1. Ensure all provided PNG assets are present under:
   - `assets/ui/`
   - `assets/characters/`
   - `assets/items/`
   - `assets/locations/`
2. Open `index.html` directly in a modern browser.

> Optional local server (recommended by some browsers):
>
> ```bash
> python3 -m http.server 8080
> ```
>
> Then open `http://localhost:8080`.

## Controls

- **Touch / Mouse**: tap/click to advance dialogs, select character, continue scenes.
- **Keyboard**:
  - `Enter` / `Space`: advance text, confirm prompts.
  - `Left` / `Right`: choose character on select screen.

## Game Flow

1. Title screen with logo and tap-to-start prompt
2. Character selection (Kush or Manna)
3. 6 destination collection scenes in fixed order:
   - Momos Aunty
   - BLR Brewing Co
   - Asha Tiffin
   - Schezuan Dragon
   - Tea Stall
   - Flower Shop
4. Ending at the lake picnic:
   - Walk-in tween
   - Gift sequence for all collected items
   - 3-heart staged reveal + pulsing hearts
   - Final replay card

## Project Structure

```text
index.html
js/
  game.js
  data/gameData.js
  scenes/
    BootScene.js
    TitleScene.js
    SelectScene.js
    LocationScene.js
    EndingScene.js
assets/
  ui/
  characters/
  items/
  locations/
capacitor.config.json
package.json
```

## Android (Capacitor)

1. Install dependencies:

```bash
npm install
```

2. Add Android platform:

```bash
npx cap add android
```

3. Copy web assets to native project:

```bash
npx cap copy
```

4. Open Android Studio project:

```bash
npx cap open android
```

5. Build APK from Android Studio (`Build > Build Bundle(s) / APK(s)`).

