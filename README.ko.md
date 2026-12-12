<h1 align="center">PlayBench</h1>

<p align="center">
  <b>미니멀한 2D/3D AI 인터랙티브 갤러리 & 멀티 토픽 쇼케이스.</b><br/>
  프롬프트 없음 · 로그인 없음 · 카드를 클릭하면 샌드박스 무대에서 바로 플레이할 수 있습니다.
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <b>한국어</b> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>라이브 데모 → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="PlayBench 갤러리 미리보기" width="880" />
</p>

## 주요 특징

- **3초 만에 바로 플레이** — 계정, 광고, 복잡한 프롬프트 없이 순수하게 웹 인터랙션 작품만 감상하고 즐길 수 있습니다.
- **6개 카테고리 · 445개 전시 작품** — 클래식 벤치마크, 3D 월드, 물리 & 셰이더, 미니 게임, 크리에이티브 UI, 와일드카드.
- [두 모델 나란히 비교 및 출처 안내](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **모델 필터링 & 동일 주제 비교** — AI 모델별 필터 및 동일 `topic` 작품 간 원클릭 전환 지원.
- **엄격한 Iframe 샌드박스 & 순수 정적 배포** — 백엔드 없이 GitHub Pages, Cloudflare Pages, Vercel, Nginx 어디서나 즉시 배포 가능.

## 오픈소스 전시 작품 감사 인사

아래의 훌륭한 **오픈소스(MIT / BSD-3-Clause / CC0-1.0)** 작품들을 원저작자 표기 및 원본 `LICENSE` 파일과 함께 전시하고 있습니다(AI 생성물로 오인되지 않도록 모델 배지는 비워 두었습니다):

| 작품 | 카테고리 | 원저작자 & 저장소 | 라이선스 |
| :--- | :--- | :--- | :--- |
| **WebGL Fluid Simulation** | 물리 & FX | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **2048** | 미니 게임 | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **Boredom Blaster** | 미니 게임 | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL Water Simulation** | 물리 & FX | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **Ocean Wave Simulation** | 3D 월드 | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D Fluid Particles** | 물리 & FX | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **Fluid Paint Canvas** | 크리에이티브 UI | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN (js13k Winner)** | 미니 게임 | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core Minimalist Arcade** | 미니 게임 | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **T-Rex Dino Runner** | 미니 게임 | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX Retro Sound Designer** | 크리에이티브 UI | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY Systems Toy** | 와일드카드 | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **Pelican Bicycle IK Animation** | 클래식 벤치마크 | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH Series (31 Exhibits: Pelican SVG / Mythos Craft / Watch / Water Clock / Meteorite / Dust2)** | 벤치마크 / 3D / 게임 | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **Curated MIT / CC0 / Apache-2.0 Classics (Flow, Trust, OutRun, Sketch.js, TexGen, Pac-Man, Chess AI, etc.)** | 전체 카테고리 | **David Li, Nicky Case, Jake Gordon, Justin Windle, Mr.doob, Dale Harvey, Lauri Hartikka, etc.** | [MIT / CC0 / Apache-2.0](./public/works/outrun-racer/LICENSE) |

> 멋진 웹 작품을 공개해 주신 개발자분들께 깊이 감사드립니다. 삭제 또는 링크 방식 변경을 원하시면 `zrannnnnl@gmail.com`으로 연락해 주세요.

## 빠른 시작

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## 라이선스

[MIT](./LICENSE)
