<h1 align="center">PlayBench</h1>

<p align="center">
  <b>ミニマルな 2D/3D AI インタラクティブ・ギャラリー＆マルチトピック展示場。</b><br/>
  プロンプト不要 · ログイン不要 · クリックして 3 秒でサンドボックス上でそのまま遊べます。
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <b>日本語</b> ·
  <a href="./README.ko.md">한국어</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>ライブデモ → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="PlayBench ギャラリープレビュー" width="880" />
</p>

## 主な特徴

- **3 秒ですぐプレイ** — アカウント登録・広告・煩雑なプロンプト表示を排除し、作品そのものに集中できる美術館スタイル。
- **6 カテゴリ × 全 449 作品** — 定番ベンチマーク、3D ワールド、物理・シェーダー、ミニゲーム、クリエイティブ UI、自由発想を網羅。
- [2画面比較・出典・クレジット](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **モデル別フィルタ＆同一お題比較** — AI モデルごとに絞り込み可能（オープンソース人間作品はモデルバッジを自動非表示）。同一トピックの別モデル作品もワンクリックで切替。
- **厳格なサンドボックス＆静的ホスティング** — `sandbox="allow-scripts allow-pointer-lock"` で安全に隔離。バックエンド不要で GitHub Pages / Cloudflare Pages / Vercel / Nginx へそのまま配置可能。

## オープンソース作品への謝辞（Credits）

以下の素晴らしい **オープンソース（MIT / BSD-3-Clause / CC0-1.0）** 作品を、元の著作権表示と `LICENSE` ファイルをそのまま保持した形で展示しています（AI 生成と誤認されないようモデルタグは意図的に空欄にしています）：

| 作品 | カテゴリ | 作者・リポジトリ | ライセンス |
| :--- | :--- | :--- | :--- |
| **WebGL Fluid Simulation** | 物理・エフェクト | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **2048** | ミニゲーム | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **Boredom Blaster** | ミニゲーム | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL Water Simulation** | 物理・エフェクト | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **Ocean Wave Simulation** | 3D ワールド | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D Fluid Particles** | 物理・エフェクト | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **Fluid Paint Canvas** | クリエイティブ UI | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN (js13k Winner)** | ミニゲーム | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core Minimalist Arcade** | ミニゲーム | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **T-Rex Dino Runner** | ミニゲーム | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX Retro Sound Designer** | クリエイティブ UI | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY Systems Toy** | 自由発想 | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **Pelican Bicycle IK Animation** | 定番ベンチマーク | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH Series (31 Exhibits: Pelican SVG / Mythos Craft / Watch / Water Clock / Meteorite / Dust2)** | ベンチマーク / 3D / ゲーム | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **Curated MIT / CC0 / Apache-2.0 Classics (Flow, Trust, OutRun, Sketch.js, TexGen, Pac-Man, Chess AI, etc.)** | 全カテゴリ | **David Li, Nicky Case, Jake Gordon, Justin Windle, Mr.doob, Dale Harvey, Lauri Hartikka, etc.** | [MIT / CC0 / Apache-2.0](./public/works/outrun-racer/LICENSE) |

> 素晴らしい作品を公開してくださった作者の皆様に心より感謝いたします。掲載方法の変更や削除をご希望の場合は `zrannnnnl@gmail.com` までご連絡ください。

## クイックスタート

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## ライセンス

[MIT](./LICENSE)
