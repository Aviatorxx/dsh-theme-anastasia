# Anastasya · Cryo Archon Dynamic Theme (`dsh-theme-anastasia`)

[![npm version](https://img.shields.io/npm/v/dsh-theme-anastasia?color=38bdf8)](https://www.npmjs.com/package/dsh-theme-anastasia)
[![GitHub release](https://img.shields.io/github/v/release/Aviatorxx/dsh-theme-anastasia?color=0ea5e9)](https://github.com/Aviatorxx/dsh-theme-anastasia/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

English | [简体中文](README.zh.md)

A dynamic live-wallpaper & frosted-glass theme plugin for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) inspired by **The Tsaritsa — Cryo Archon Anastasya (Anastasia) of Snezhnaya** from *Genshin Impact*.

![Live Demo](assets/previews/live-demo.gif)

## Previews

| Snezhnaya Midnight (Dark + 1px Silk Halo) | Frost Daylight (Light Mode) |
| :---: | :---: |
| ![Dark Mode](assets/previews/dark-typing.webp) | ![Light Mode](assets/previews/light-mode.webp) |

| Pure Showcase Mode (`Alt + V`) | Native Settings Panel (`Settings → 冰神主题`) |
| :---: | :---: |
| ![Showcase Mode](assets/previews/showcase-mode.webp) | ![Settings Panel](assets/previews/settings-panel.webp) |

## Install

### 1. From npm (recommended)

```sh
dsh plugin --profile web add dsh-theme-anastasia
```

*(Within 24 hours of a new release, pin the version to bypass pnpm's release-age cooldown: `dsh plugin --profile web add dsh-theme-anastasia@1.3.0`.)*

### 2. In DSH Web / Desktop UI

Open **Plugins → Add plugin** (or **Plugin Market → Themes**), search **`dsh-theme-anastasia`** (or `anastasia` / `tsaritsa` / `genshin`), click **Install**, then restart DSH.

### 3. From GitHub Release tarball (no build step)

```sh
dsh plugin --profile web add https://github.com/Aviatorxx/dsh-theme-anastasia/releases/download/v1.3.0/dsh-theme-anastasia-1.3.0.tgz
```

## Features

- **4 Built-in 2.5K Authentic Scenes with Adaptive Palettes**: *Frost Palace*, *Frostblade Nocturne*, *Astral Rose Window*, and *Snezhnaya Key Art*. Switching scenes smoothly crossfades wallpapers and updates accent & aurora hues automatically. Optional scene rotation (10 / 30 / 60 min).
- **Custom Looping Video & Animated Wallpaper Upload**: Upload local `.mp4`, `.webm`, `.mov`, `.gif`, `.webp`, `.png`, or `.jpg` files (up to 80 MB) served via HTTP Range `206` streaming routes on the host.
- **Dual-Canvas 60fps Snow & Vector Cryo Crystals**: Far/mid snow layers on the backdrop canvas and 6-petal vector cryo snowflakes + cursor frost sparks + click ripples on a `pointer-events: none` foreground canvas (`z-index: 40`, above chat surfaces, below modal dialogs). Automatically pauses when the browser tab is hidden and respects `prefers-reduced-motion`.
- **Living Camera & Reactive Effects**: Subtle Ken Burns drift, damped 3D mouse parallax, top aurora shimmer that accelerates while the agent is streaming, a 1px animated silk border on the focused/typing composer card, typing frost sparks, and a hero-only inscription badge (geometry-checked so it never overlaps the active chat composer).
- **Unified Full-Bleed Cryo Glass (Light & Dark)**: Zero opaque sidebar cutout or multi-layer haze — the live artwork flows edge-to-edge behind a single whisper-thin frosted sidebar, liquid-glass composer card, translucent `New Session` / `+` buttons, and frosted chat bubbles. Full `--dsw-*` token overrides with `::before` glass mounting so `position: fixed` Settings modals are never trapped.
- **Two Control Surfaces**:
  - Floating cryo orb + quick drawer (**`Alt + A`**)
  - Pure Showcase mode (**`Alt + V`**, press `Esc` or click to return)
  - Native DSH Settings section (**Settings → 冰神主题**), persisted in `$DSH_HOME/dsh-theme-anastasia.json`.

## Shortcuts

- `Alt + A` — Toggle quick cryo control drawer
- `Alt + V` — Toggle Pure Showcase mode (fade UI out to admire the live scene)
- `Esc` — Exit Showcase mode or close the drawer

## Artwork Attribution & Disclaimer

This is an **unofficial, non-commercial fan-made theme plugin** for DeepSeek Harness.

- *Genshin Impact* and the character **The Tsaritsa (Anastasya / Anastasia)** are trademarks and copyrights of HoYoverse / COGNOSPHERE PTE. LTD.
- Bundled official promotional art & fan illustrations (`torino_akua`, `sakuramochi1003`) were sourced from public art/wallpaper archives for non-commercial fan customization. All copyrights belong to their respective artists and rightsholders.
- If you are an artist or rightsholder and would like any artwork removed or credited differently, please open an issue on this repository and it will be addressed promptly.

## License

Plugin source code is licensed under [MIT](LICENSE).
