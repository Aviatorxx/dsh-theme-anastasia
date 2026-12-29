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

*(Within 24 hours of a new release, pin the version to bypass pnpm's release-age cooldown: `dsh plugin --profile web add dsh-theme-anastasia@1.8.0`.)*

### 2. In DSH Web / Desktop UI

Open **Plugins → Add plugin** (or **Plugin Market → Themes**), search **`dsh-theme-anastasia`** (or `anastasia` / `tsaritsa` / `genshin`), click **Install**, then restart DSH.

### 3. From GitHub Release tarball (no build step)

```sh
dsh plugin --profile web add https://github.com/Aviatorxx/dsh-theme-anastasia/releases/download/v1.8.0/dsh-theme-anastasia-1.8.0.tgz
```

## Features

- **4 Built-in 2.5K Authentic Scenes with Adaptive Palettes**: *Frost Palace*, *Frostblade Nocturne*, *Astral Rose Window*, and *Snezhnaya Key Art*. Switching scenes smoothly crossfades wallpapers and updates accent & aurora hues automatically. Optional scene rotation (10 / 30 / 60 min).
- **Custom Wallpaper Studio + Dynamic / Static Mode (Static-to-Live Engine)**: Click or drag-and-drop any local `.png`, `.jpg`, `.webp`, `.avif`, `.gif`, `.mp4`, `.webm`, or `.mov` file (up to 80 MB, HTTP Range `206` streaming) with live thumbnail preview. Toggle anytime between **✨ Dynamic Wallpaper** (automatically transforms even ordinary static photos into cinematic 2.5D live wallpapers with `<1ms` adaptive palette extraction, breathing Ken Burns + 2.5D perspective tilt, volumetric light-shaft sweep, and 3 ambient styles: *Cryo Snow*, *Floating Stardust Bokeh*, or *Minimal Aurora*) and **🖼 Static Wallpaper** (freezes videos and animated GIF/WebP on frame 1 and halts `requestAnimationFrame` for zero idle GPU/CPU usage).
- **Dual-Canvas 60fps Snow & Vector Cryo Crystals**: Far/mid snow layers on the backdrop canvas and 6-petal vector cryo snowflakes + cursor frost sparks + click ripples on a `pointer-events: none` foreground canvas (`z-index: 40`, above chat surfaces, below modal dialogs). Automatically pauses when the browser tab is hidden and respects `prefers-reduced-motion`.
- **Living Camera, Royal Cryo Composer, Snezhnaya Hero Chrome & Custom Inscription**: Subtle Ken Burns drift, damped 3D mouse parallax, selectable **Composer Ornaments** (*Royal Cryo Crown + 4-corner filigree + crystal gem send button* / *Crystal Prism* / *Minimal*), selectable **Snezhnaya Hero Styles** (*Snezhnaya Palace* octagonal beveled plaque with twin ice-spear wings & serif frost glaze / *Polar Starline* frameless aurora mist with twin astral underline / *Native*, plus a faceted **Genshin Cryo-inspired elemental emblem** with orbiting Vision ring or *Original Fish*, and optional **custom hero title**), custom Cryo SVG favicon, aurora & thinking-row cryo shimmer during AI streaming, 1px silk border on focused/typing composer, typing sparks, and a **customizable & dismissible** hero inscription quote (defaults to the active scene's Cryo verse, editable live in both the quick drawer and Settings).
- **✨ Smart Cryo Focus & 4-Tier Active-Chat Readability (Zero Hero Interference)**: Keeps the empty Hero screen 100% full-bleed while **Smart Cryo Focus** (default) adapts automatically to your intent — compact `fit-content` crystal notes for brief replies (never blocking character art), automatic frost condensation for dense replies (code/tables/lists/math), smooth `~92%` clarity focus on hover/text-selection/streaming, gentle `+2.5px` optical depth blur when scrolling long threads, plus one-click switching to **❄ Crystal Cards**, **📖 Frost Column**, or **🫧 Pure Clear**.
- **Native Sidebar Trigger, Privacy Blur & Shareable Config**:
  - Native sidebar-footer **`❄ 冰神主题`** button popping up a sleek bottom-left control popover, alongside the floating cryo orb (**`Alt + A`**)
  - One-click **Privacy Blur Mode (`Alt + P`)** softly blurs sidebar workspace & session names for screenshots / screen sharing (unblurs on hover)
  - Pure Showcase mode (**`Alt + V`**, press `Esc` or click to return)
  - Native DSH Settings section (**Settings → 冰神主题**) with JSON config **Export / Import**, persisted in `$DSH_HOME/dsh-theme-anastasia.json`.

## Shortcuts

- `Alt + A` — Toggle quick cryo control drawer
- `Alt + V` — Toggle Pure Showcase mode (fade UI out to admire the live scene)
- `Alt + P` — Toggle Privacy Blur mode (blur sidebar workspace & session names)
- `Esc` — Exit Showcase mode or close the drawer

## Artwork Attribution & Disclaimer

This is an **unofficial, non-commercial fan-made theme plugin** for DeepSeek Harness.

- *Genshin Impact* and the character **The Tsaritsa (Anastasya / Anastasia)** are trademarks and copyrights of HoYoverse / COGNOSPHERE PTE. LTD.
- Bundled official promotional art & fan illustrations (`torino_akua`, `sakuramochi1003`) were sourced from public art/wallpaper archives for non-commercial fan customization. All copyrights belong to their respective artists and rightsholders.
- If you are an artist or rightsholder and would like any artwork removed or credited differently, please open an issue on this repository and it will be addressed promptly.

## License

Plugin source code is licensed under [MIT](LICENSE).
