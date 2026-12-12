<h1 align="center">PlayBench</h1>

<p align="center">
  <b>Minimalist 2D/3D AI Interactive Gallery & Multi-Topic Benchmark Showcase.</b><br/>
  Zero prompts · Zero login · Click any card and play live in a sandboxed browser stage.
</p>

<p align="center">
  <b>English</b> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.ko.md">한국어</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>Live Demo → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="PlayBench gallery preview" width="880" />
</p>

## Highlights

- **Play in 3 Seconds** — No accounts, no prompt walls, no ads. Open the gallery, pick an exhibit, and interact immediately.
- **445 Curated Exhibits Across 6 Categories** — Classic Benchmarks, 3D Worlds, Physics & FX, Mini Games, Creative UI, and Wildcards.
- [Compare two models side by side. Sources, credits and updates](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **Multi-Model & Same-Topic Comparison** — Filter by AI model (untagged open-source works cleanly hide model badges) and switch across models on the same benchmark topic in one click.
- **Strict Iframe Sandbox & Portable Static Build** — Exhibits run inside `sandbox="allow-scripts allow-pointer-lock"` (`referrerPolicy="no-referrer"`). Zero backend, relative asset paths (`base: './'`) + Hash routing work out of the box on GitHub Pages, Cloudflare Pages, Vercel, or Nginx.
- **Bilingual & Theme-Aware** — Instant `EN / 中文` switching via `i18next`, plus Light / Dark / System themes with zero-flash hydration.

## Open-Source Exhibits Acknowledgments

PlayBench proudly features several beloved **open-source (MIT / BSD-3-Clause / CC0-1.0)** browser works alongside AI-created exhibits. All original copyright notices and `LICENSE` files are preserved intact inside each exhibit folder, and model badges are intentionally omitted so human-crafted classics are never misattributed to AI:

| Exhibit | Category | Author & Source | License |
| :--- | :--- | :--- | :--- |
| **WebGL Fluid Simulation** | Physics & FX | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **2048** | Mini Games | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **Boredom Blaster** | Mini Games | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL Water Simulation** | Physics & FX | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **Ocean Wave Simulation** | 3D Worlds | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D Fluid Particles** | Physics & FX | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **Fluid Paint Canvas** | Creative UI | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN (js13k Winner)** | Mini Games | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core Minimalist Arcade** | Mini Games | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **T-Rex Dino Runner** | Mini Games | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX Retro Sound Designer** | Creative UI | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY Systems Toy** | Wildcards | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **Pelican Bicycle IK Animation** | Classic Benchmarks | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH Series (31 Exhibits: Pelican SVG / Mythos Craft 3D / Skeleton Watch / Water Clock / Meteorite / Dust2)** | Classics, 3D & Games | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **WebGL Curl Noise Flow** | Physics & FX | **David Li** — [dli/flow](https://github.com/dli/flow) | [MIT](./public/works/curl-flow-3d/LICENSE) |
| **Evolution of Trust / Polygons / Fireflies** | Wildcards & Physics | **Nicky Case** — [ncase/trust](https://github.com/ncase/trust) · [polygons](https://github.com/ncase/polygons) · [fireflies](https://github.com/ncase/fireflies) | [CC0-1.0](./public/works/evolution-of-trust/LICENSE) |
| **OutRun / Tetris / Pong / Delta / Gauntlet / Snakes / Platformers** | Mini Games | **Jake Gordon** — [jakesgordon/javascript-racer](https://github.com/jakesgordon/javascript-racer) | [MIT](./public/works/outrun-racer/LICENSE) |
| **Sketch.js Particles / Drawing / Three** | Physics, UI & 3D | **Justin Windle** — [soulwire/sketch.js](https://github.com/soulwire/sketch.js) | [MIT](./public/works/sketch-particles/LICENSE.md) |
| **TexGen.js Studio & Node Editor** | Wildcards & UI | **Mr.doob** — [mrdoob/texgen.js](https://github.com/mrdoob/texgen.js) | [MIT](./public/works/texgen-studio/LICENSE) |
| **Pac-Man / Simple Chess AI / Coil / Tower / Pendulums / Synths** | Games, Physics & UI | **Dale Harvey, Lauri Hartikka, Lee Reilly, iamkun, Abhishek, museHD, Isaiah Odhner, SeedCode, etc.** | [MIT / Apache-2.0 / WTFPL](./public/works/classic-pacman/LICENSE) |

> Huge thanks to these authors for sharing inspiring, self-contained web craft with the community! If any author prefers a direct link-out or removal, please email `zrannnnnl@gmail.com` or open an issue and we will honor it immediately.

## Quick Start

Requires [Node.js 20+](https://nodejs.org/).

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## Build & Self-Check

```bash
npm run build
npm run check
```

## License

PlayBench shell & original exhibits are released under the [MIT License](./LICENSE). Featured third-party open-source exhibits retain their respective MIT licenses listed above.
