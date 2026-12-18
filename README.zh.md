# 霜冕昭苏 · 原神冰神安娜丝塔夏（安娜斯塔夏）动态主题 (`dsh-theme-anastasia`)

[![npm version](https://img.shields.io/npm/v/dsh-theme-anastasia?color=38bdf8)](https://www.npmjs.com/package/dsh-theme-anastasia)
[![GitHub release](https://img.shields.io/github/v/release/Aviatorxx/dsh-theme-anastasia?color=0ea5e9)](https://github.com/Aviatorxx/dsh-theme-anastasia/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) | 简体中文

为 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 打造的《原神》至冬冰之女皇·**安娜丝塔夏（安娜斯塔夏 / Tsaritsa）**动态壁纸与冰晶毛玻璃主题插件，零外部运行时依赖，兼容 DSH 0.2.x / 0.3.x。

![实机动态预览](assets/previews/live-demo.gif)

## 实机预览

| 至冬极夜（暗色 + 1px 冰晶丝绸输入边） | 霜雪圣殿（亮色模式） |
| :---: | :---: |
| ![暗色模式](assets/previews/dark-typing.webp) | ![亮色模式](assets/previews/light-mode.webp) |

| 纯享赏图模式（`Alt + V`） | 原生设置页（`设置 → 冰神主题`） |
| :---: | :---: |
| ![纯享赏图](assets/previews/showcase-mode.webp) | ![设置页](assets/previews/settings-panel.webp) |

## 安装方式

### 1. 通过 npm 一键安装（推荐）

```sh
dsh plugin --profile web add dsh-theme-anastasia
```

*(新版本发布 24 小时内，可指定版本号绕过 pnpm 冷静期：`dsh plugin --profile web add dsh-theme-anastasia@1.3.0`。)*

### 2. 在 DSH 界面中安装

打开 **插件 → 添加插件**（或在 **Plugin Market → Themes** 中搜索 `dsh-theme-anastasia` / `冰神` / `安娜斯塔夏` / `原神`），点击 **安装** 并重启 DSH 即可。

### 3. 通过 GitHub Release 预构建包安装

```sh
dsh plugin --profile web add https://github.com/Aviatorxx/dsh-theme-anastasia/releases/download/v1.3.0/dsh-theme-anastasia-1.3.0.tgz
```

## 核心特性

- **4 套精选 2.5K 角色一致超清场景 + 场景自适应色相**：内置「霜冕冰宫」「霜刃裁夜」「星轮执棋」「至冬星穹」，支持平滑交叉淡入切换、构图焦点调节、可选定时轮播（10 / 30 / 60 分钟），切换时自动联动强调色与极光色相。
- **自定义动态视频 / 动图壁纸**：支持上传本地 `.mp4 / .webm / .mov / .gif / .webp / .png / .jpg`（上限 80 MB），宿主路由支持 HTTP Range `206` 流式静音无缝循环播放，同时可继续叠加飘雪与极光。
- **双画布 60fps 三层景深飘雪 & 矢量六角冰晶**：远/中景雪雾位于背景层，近景矢量六角冰晶、光标霜尘与点击微漪位于 `pointer-events: none` 前景层（`z-index: 40`，高于聊天界面、低于弹窗与菜单）；后台切页自动停帧省电，遵循 `prefers-reduced-motion`。
- **细腻动态小巧思**：
  - 缓慢呼吸运镜（Ken Burns）+ 阻尼 3D 鼠标微视差；
  - 输入框 1px 冰晶丝绸流光边（聚焦 7.5s 缓行、打字 2.4s 提速 + 光标冰晶星芒）；
  - AI 流式思考/生成时极光亮度与飘雪速度自动微提呼应；
  - 空会话首页底部克制浮现「霜冕微语」铭文签（基于真实几何位置判断，进入对话或开启弹窗自动隐身，绝不遮挡输入框）。
- **全屏浑然一体液态冰晶玻璃（明暗双模）**：彻底消除侧栏与主画布的多层叠加黑墙与灰块按钮，壁纸从最左侧至最右侧全幅贯通；侧栏、`New Session` 按钮、液态玻璃输入卡、`+` 按钮与对话气泡统一通透磨砂语言，支持画布不透明度一路调至 `0%`（内置「通透浑然 / 清晰阅读 / 极净赏图」三档预设）；侧栏与输入卡毛玻璃均走 `::before` 伪元素，绝不破坏内部 `position: fixed` 设置弹窗布局。
- **双控制入口**：右下角冰晶悬浮球（`Alt + A`）、一键「纯享赏图」模式（`Alt + V`）、以及原生 **设置 → 冰神主题** 完整配置页（持久化至 `$DSH_HOME/dsh-theme-anastasia.json`）。

## 快捷键

- `Alt + A` — 打开/关闭右下角冰神主题快捷控制抽屉
- `Alt + V` — 进入/退出「纯享赏图」模式（优雅淡出界面欣赏动态壁纸）
- `Esc` — 退出赏图模式或关闭抽屉

## 素材来源与版权声明

本插件为**非官方、非商业性质的同人二创主题插件**：

- 《原神》及角色「冰之女皇·安娜丝塔夏（安娜斯塔夏）」之商标与版权归属米哈游 / HoYoverse（COGNOSPHERE PTE. LTD.）所有。
- 内置壁纸素材包含 7.3 版本官方宣传图与公开同人画师作品（`torino_akua`、`sakuramochi1003`），仅作个人交流与同人美化展示，版权归原作者及版权方所有。
- 如原作者或版权方认为相关图片存在侵权或需补充署名/移除，请通过 GitHub Issue 联系，我们将第一时间配合处理与替换。

## 开源协议

插件源代码采用 [MIT](LICENSE) 协议开源。
