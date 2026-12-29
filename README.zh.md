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

*(新版本发布 24 小时内，可指定版本号绕过 pnpm 冷静期：`dsh plugin --profile web add dsh-theme-anastasia@1.8.0`。)*

### 2. 在 DSH 界面中安装

打开 **插件 → 添加插件**（或在 **Plugin Market → Themes** 中搜索 `dsh-theme-anastasia` / `冰神` / `安娜斯塔夏` / `原神`），点击 **安装** 并重启 DSH 即可。

### 3. 通过 GitHub Release 预构建包安装

```sh
dsh plugin --profile web add https://github.com/Aviatorxx/dsh-theme-anastasia/releases/download/v1.8.0/dsh-theme-anastasia-1.8.0.tgz
```

## 核心特性

- **4 套精选 2.5K 角色一致超清场景 + 场景自适应色相**：内置「霜冕冰宫」「霜刃裁夜」「星轮执棋」「至冬星穹」，支持平滑交叉淡入切换、构图焦点调节、可选定时轮播（10 / 30 / 60 分钟），切换时自动联动强调色与极光色相。
- **自定义壁纸 + 动/静态一键切换（静态图自动转动态活画）**：在快捷抽屉和设置页支持点击或**直接拖拽上传**本地 `.png / .jpg / .webp / .avif / .gif / .mp4 / .webm / .mov`（上限 80 MB，支持 HTTP Range `206` 流式播放）并展示实时预览。随时在 **「✨ 动态壁纸」**（哪怕上传普通静态图，也会自动 `<1ms` 提取画面主色并升级为 2.5D 呼吸运镜 + 微倾视差 + 丁达尔光束扫光，并支持 **❄ 飘雪冰晶 / ✨ 浮光星尘 / 🌌 流光呼吸** 三种百搭氛围）与 **「🖼 静态壁纸」**（视频与 GIF/动态 WebP 自动冻结首帧，彻底停掉 `requestAnimationFrame` 实现零 GPU 占用）之间切换。
- **双画布 60fps 三层景深飘雪 & 矢量六角冰晶**：远/中景雪雾位于背景层，近景矢量六角冰晶、光标霜尘与点击微漪位于 `pointer-events: none` 前景层（`z-index: 40`，高于聊天界面、低于弹窗与菜单）；后台切页自动停帧省电，遵循 `prefers-reduced-motion`。
- **细腻动态小巧思 & 皇室冰冠装饰**：
  - 缓慢呼吸运镜（Ken Burns）+ 阻尼 3D 鼠标微视差；
  - 输入框主角定制：**「至冬冰冠（三峰皇冠 + 四角霜晶银丝花角 + 冰蓝宝石发送钮）/ 简约冰棱 / 纯净原生」** 三档切换；
  - 欢迎标题与工作区栏定制：**「❄ 至冬圣殿（八角冰晶圣匾 + 双翼冰枪棱饰 + 古典霜釉字色 + 斜切铭牌）/ ✦ 极夜星穹（无框极光雾 + 双轨星棱底线）/ 原生极简」**，支持切换 **❄ 原神风立体冰元素徽记（六芒折面冰花 + 公转神之眼星环）/ 🐳 原版小鲸鱼** 与 **自定义欢迎主标题**；
  - 输入框 1px 冰晶丝绸流光边（聚焦 7.5s 缓行、打字 2.4s 提速 + 光标冰晶星芒）；
  - AI 流式思考/生成时极光亮度、飘雪速度与思考过程行冰蓝流光同步呼应；
  - 空会话首页底部「霜冕微语」铭文签**支持自定义内容与随时关闭**（留空默认显示当前场景至冬铭文，在快捷面板与设置页均可实时编辑或一键恢复默认）。
- **首页全透 + 「✨ 智能霜镜」4 档自适应阅读护眼**：首页（Hero）保持 100% 全屏通透赏图；进入活跃对话后默认启用 **「✨ 智能霜镜」**——简短回复自动收束为紧凑 `fit-content` 轻透冰笺不遮脸，含代码/表格/列表/公式的长回复自动展开增清，鼠标悬停精读、选中文本或 AI 流式输出时当前卡片丝滑凝霜聚焦至 `~92%` 清晰度，长对话滚动自动介入 `+2.5px` 电影级景深柔焦；同时保留 **「❄ 常驻冰晶 / 📖 霜纱卷轴 / 🫧 澄净无框」** 一键切换。
- **双原生入口 + 隐私保护 + 配置分享**：
  - 侧栏底部原生 **`❄ 冰神主题`** 快捷入口（就近弹出左下角面板）与右下角冰晶悬浮球（`Alt + A`）；
  - **一键隐私模糊（`Alt + P`）**：截图或录屏时柔和模糊侧栏工作区与会话名称，鼠标悬停即自动恢复清晰；
  - 一键「纯享赏图」模式（`Alt + V`）、原生 **设置 → 冰神主题** 完整配置页与 **JSON 配置导出/导入**（持久化至 `$DSH_HOME/dsh-theme-anastasia.json`）。

## 快捷键

- `Alt + A` — 打开/关闭冰神主题快捷控制面板
- `Alt + V` — 进入/退出「纯享赏图」模式（优雅淡出界面欣赏动态壁纸）
- `Alt + P` — 开启/关闭隐私模糊模式（保护侧栏工作区与会话名）
- `Esc` — 退出赏图模式或关闭面板

## 素材来源与版权声明

本插件为**非官方、非商业性质的同人二创主题插件**：

- 《原神》及角色「冰之女皇·安娜丝塔夏（安娜斯塔夏）」之商标与版权归属米哈游 / HoYoverse（COGNOSPHERE PTE. LTD.）所有。
- 内置壁纸素材包含 7.3 版本官方宣传图与公开同人画师作品（`torino_akua`、`sakuramochi1003`），仅作个人交流与同人美化展示，版权归原作者及版权方所有。
- 如原作者或版权方认为相关图片存在侵权或需补充署名/移除，请通过 GitHub Issue 联系，我们将第一时间配合处理与替换。

## 开源协议

插件源代码采用 [MIT](LICENSE) 协议开源。
