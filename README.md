# Geyser Spectrum

Geyser Spectrum is a browser-based 2D geothermal logic puzzle built with HTML5 Canvas, CSS3, and vanilla JavaScript. Operate spectroscope units, align spectral bands with absorption patterns, unlock elemental locks, build combos, and stabilize geothermal systems before eruption pressure blocks the route.

## Features

- Five progressively difficult playable levels
- Spectroscope and light-dispersion controls
- Absorption-line matching and elemental locks
- Combo timer bonuses and pressure cycles
- Mouse and keyboard controls
- Score tracking and localStorage progression
- Victory, failure, retry, and next-level states
- Responsive Canvas layout
- Original Web Audio sound effects with mute control
- GitHub Pages-compatible static structure

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas
- Web Audio API
- localStorage

## Run Locally

Open `index.html` directly in a modern browser, or serve the repository root:

```text
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Controls

- Mouse: select menu buttons, spectral bands, and arrow controls
- Enter: start or confirm
- Escape: return to the main menu
- Left/Right or A/D: change spectral band
- 1–6: select a spectral band
- Q/E: adjust dispersion
- Tab: switch spectroscope units
- Space/Enter: attempt an absorption match
- R: retry
- N: next level after victory
- M: mute or unmute audio

## Levels

1. **First Light** - Guided single-lock introduction
2. **Split Spectrum** - Two lanes and target switching
3. **Thermal Crossroads** - Three stations and complex sequences
4. **Pressure Cascade** - Faster pressure cycles and difficult combinations
5. **The Final Spectrum** - Combined five-lock stabilization challenge

## Testing

Open `index.html?test=1` in a browser. The smoke harness verifies victory completion for all five levels and exposes results at `window.smokeTestResults`.

## Repository

- GitHub: https://github.com/sharmika3112-cmd/Geyser-Spectrum

## GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings** > **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select the `master` branch and `/ (root)` folder.
5. Save. The game will be available at:
   `https://sharmika3112-cmd.github.io/Geyser-Spectrum/`
