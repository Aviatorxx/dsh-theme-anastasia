# Anastasya · Cryo Archon Dynamic Theme (`dsh-theme-anastasia`)

English | [简体中文](README.zh.md)

A dynamic, zero-dependency theme plugin for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) inspired by **The Tsaritsa (Anastasya Feodorovna Snezhnaya)** from *Genshin Impact*.

![Live Demo](assets/previews/live-demo.gif)

## Previews

| Snezhnaya Midnight (Dark + 1px Silk Halo) | Frost Daylight (Light Mode) |
| :---: | :---: |
| ![Dark Mode](assets/previews/dark-typing.webp) | ![Light Mode](assets/previews/light-mode.webp) |

| Pure Showcase Mode (`Alt + V`) | Native Settings Panel (`Settings → 冰神主题`) |
| :---: | :---: |
| ![Showcase Mode](assets/previews/showcase-mode.webp) | ![Settings Panel](assets/previews/settings-panel.webp) |

## Features

- **4 Built-in 2.5K Scenes with Adaptive Palettes**: *Frost Palace*, *Beyond the Board*, *Sovereign Gaze*, and *Snezhnaya Key Art*. Switching scenes smoothly crossfades wallpapers and updates accent & aurora hues automatically. Optional scene rotation (10 / 30 / 60 min).
- **Custom Looping Video & Animated Wallpaper Upload**: Upload local `.mp4`, `.webm`, `.mov`, `.gif`, `.webp`, `.png`, or `.jpg` files (up to 80 MB) served via HTTP Range `206` streaming routes on the host.
- **Dual-Canvas 60fps Snow & Vector Cryo Crystals**: Far/mid snow layers on the backdrop canvas and 6-petal vector cryo snowflakes + cursor frost sparks + click ripples on a `pointer-events: none` foreground canvas (`z-index: 40`, above chat surfaces, below modal dialogs). Automatically pauses when the browser tab is hidden and respects `prefers-reduced-motion`.
- **Living Camera & Reactive Effects**: Subtle Ken Burns drift, damped 3D mouse parallax, top aurora shimmer that accelerates while the agent is streaming, a 1px animated silk border on the focused/typing composer card, typing frost sparks, and a hero-only inscription badge (geometry-checked so it never overlaps the active chat composer).
- **Safe Frosted Glass Tokens (Light & Dark)**: Full `--dsw-*` token overrides for both light and dark modes. Sidebar and composer glass filters are mounted on `::before` pseudo-elements so `position: fixed` descendants (such as Settings modals) are never trapped.
- **Two Control Surfaces**:
  - Floating cryo orb + quick drawer (**`Alt + A`**)
  - Pure Showcase mode (**`Alt + V`**, press `Esc` or click to return)
  - Native DSH Settings section (**Settings → 冰神主题**), persisted in `$DSH_HOME/dsh-theme-anastasia.json`.

## Install

### From GitHub Release tarball (recommended, no build step)

```sh
dsh plugin --profile web add https://github.com/Aviatorxx/dsh-theme-anastasia/releases/download/v1.2.0/dsh-theme-anastasia-1.2.0.tgz
```

### From GitHub repository

```sh
dsh plugin --profile web add github:Aviatorxx/dsh-theme-anastasia
```

Restart `dsh web` (or apply restart from the Plugins page) after installing.

## Shortcuts

- `Alt + A` — Toggle quick cryo control drawer
- `Alt + V` — Toggle Pure Showcase mode (fade UI out to admire the live scene)
- `Esc` — Exit Showcase mode or close the drawer

## Artwork Attribution & Disclaimer

This is an **unofficial, non-commercial fan-made theme plugin** for DeepSeek Harness.

- *Genshin Impact* and the character **The Tsaritsa (Anastasya)** are trademarks and copyrights of HoYoverse / COGNOSPHERE PTE. LTD.
- Bundled fan illustrations were sourced from public wallpaper archives (Wallhaven) for non-commercial fan customization. All copyrights belong to their respective artists and rightsholders.
- If you are an artist or rightsholder and would like any artwork removed or credited differently, please open an issue on this repository and it will be addressed promptly.

## License

Plugin source code is licensed under [MIT](LICENSE).
