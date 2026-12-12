<h1 align="center">PlayBench</h1>

<p align="center">
  <b>面向大众的极简 2D/3D AI 前端交互展厅与多题考场。</b><br/>
  不堆提示词 · 无登录门槛 · 点开卡片 3 秒直接在沙盒舞台上手玩。
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <b>简体中文</b> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.ko.md">한국어</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>在线体验 → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="PlayBench 画廊预览" width="880" />
</p>

## 核心特点

- **点开即玩** — 无账号注册、无硬核提示词堆砌、无广告；首页只加载压缩 16:9 封面，进入详情才挂载实时画布，丝滑流畅。
- **6 大分类 · 445 件可玩展品** — 涵盖经典基准题、3D 场景与交互、物理与动效实验、单页小游戏、创意 UI、自由脑洞。
- [支持双屏对比。查看题目分组、来源署名与更新办法](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **多模型筛选与同题横评** — 按模型快速筛选（未标注模型的开源作品自动隐藏徽章），同考题（`topic`）详情页支持一键切换不同 AI 交卷。
- **严格沙盒与纯静态零运维** — 展品统一隔离运行于 `sandbox="allow-scripts allow-pointer-lock"`；纯静态产物（`base: './'` + Hash 路由），一套 `dist/` 直接兼容 GitHub Pages、Cloudflare Pages、Vercel 或任意 Nginx 目录。
- **双语与三态主题** — 内置 `i18next` 中/英切换，支持亮色 / 暗色 / 跟随系统无闪烁切换。

## 特别致谢 · 开源展品版权声明

PlayBench 在展示 AI 生成交互作品的同时，也精选收录了以下广受喜爱的 **宽松开源协议（MIT / BSD-3-Clause / CC0-1.0）** 浏览器佳作。每个开源展品目录下均完整保留原作者版权声明与原始 `LICENSE` 文件，且刻意留空模型标签，绝不将人类开源精品误标为 AI 产物：

| 展品名称 | 所属分类 | 原作者与开源仓库 | 开源协议 |
| :--- | :--- | :--- | :--- |
| **WebGL 彩色流体模拟** | 物理与动效实验 | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **经典数字合并 2048** | 单页小游戏 | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **星际像素弹幕街机** | 单页小游戏 | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL 3D 水面折射模拟** | 物理与动效实验 | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **FFT 实时海洋波浪模拟** | 3D 场景与交互 | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D 流体粒子模拟盒** | 物理与动效实验 | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **WebGL 仿真油画画板** | 创意 UI | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN 赛博空间站** | 单页小游戏 | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core 核心守护街机** | 单页小游戏 | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **Chrome 经典小恐龙跑酷** | 单页小游戏 | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX 8-bit 音效合成台** | 创意 UI | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY 系统反馈画板** | 自由脑洞 | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **双骨骼 IK 鹈鹕骑行动画** | 经典基准题 | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH 同题基准系列（31 件：鹈鹕 SVG / 神话 MC / 机械表 / 水运仪象台 / 陨石子弹 / Dust2）** | 经典 / 3D / 游戏 | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **WebGL 卷曲噪声粒子流** | 物理与动效实验 | **David Li** — [dli/flow](https://github.com/dli/flow) | [MIT](./public/works/curl-flow-3d/LICENSE) |
| **信任的进化 / 多边形的寓言 / 萤火虫同步** | 自由脑洞 & 物理 | **Nicky Case** — [ncase/trust](https://github.com/ncase/trust) · [polygons](https://github.com/ncase/polygons) · [fireflies](https://github.com/ncase/fireflies) | [CC0-1.0](./public/works/evolution-of-trust/LICENSE) |
| **OutRun 赛车 / 俄罗斯方块 / 乒乓 / Delta / 地牢 / 贪吃蛇等 8 作** | 单页小游戏 | **Jake Gordon** — [jakesgordon/javascript-racer](https://github.com/jakesgordon/javascript-racer) | [MIT](./public/works/outrun-racer/LICENSE) |
| **Sketch.js 霓虹粒子 / 流体涂鸦 / Three 粒子场** | 物理 / UI / 3D | **Justin Windle** — [soulwire/sketch.js](https://github.com/soulwire/sketch.js) | [MIT](./public/works/sketch-particles/LICENSE.md) |
| **TexGen 程序化纹理台 & 节点编辑器** | 自由脑洞 & UI | **Mr.doob** — [mrdoob/texgen.js](https://github.com/mrdoob/texgen.js) | [MIT](./public/works/texgen-studio/LICENSE) |
| **吃豆人 / 象棋 AI / Coil / 盖楼 / 双摆 / 繁花曲线 / 虚拟吉他 / 鼓机等** | 游戏 / 物理 / UI | **Dale Harvey, Lauri Hartikka, Lee Reilly, iamkun, Abhishek, museHD, Isaiah Odhner 等** | [MIT / Apache-2.0 / WTFPL](./public/works/classic-pacman/LICENSE) |

> 衷心感谢以上开发者向社区分享如此纯粹、惊艳的 Web 作品！如原作者更倾向外链跳转或不希望在此镜像展示，请发邮件至 `zrannnnnl@gmail.com` 或提交 Issue，我们将第一时间配合调整或移除。

## 本地启动

需要 [Node.js 20+](https://nodejs.org/)。

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## 构建与自检

```bash
npm run build
npm run check
```

## 开源协议

PlayBench 主体框架与自建展品采用 [MIT License](./LICENSE)；收录的第三方开源展品各自沿用上表所列开源协议。
