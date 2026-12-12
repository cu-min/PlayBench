<h1 align="center">PlayBench</h1>

<p align="center">
  <b>Galerie minimaliste d'expériences interactives 2D/3D générées par IA.</b><br/>
  Sans prompts · Sans inscription · Cliquez et jouez immédiatement dans un bac à sable sécurisé.
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.ko.md">한국어</a> ·
  <a href="./README.es.md">Español</a> ·
  <b>Français</b>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>Démo en ligne → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="Aperçu de PlayBench" width="880" />
</p>

## Points forts

- **Jouable en 3 secondes** — Aucun compte, aucune publicité, uniquement des œuvres web vivantes.
- **445 œuvres dans 6 catégories** — Benchmarks classiques, Mondes 3D, Physique & FX, Mini-jeux, UI créative et Cartes blanches.
- [Comparaison côte à côte, sources et crédits](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **Filtre par modèle & comparaison par sujet** — Comparez plusieurs modèles sur un même défi en un clic.
- **Isolation Sandbox & 100 % statique** — Déploiement immédiat sur GitHub Pages, Cloudflare Pages, Vercel ou Nginx.

## Remerciements Open Source

PlayBench met à l'honneur ces œuvres web **open-source (MIT / BSD-3-Clause / CC0-1.0)**, en conservant leurs fichiers `LICENSE` d'origine et sans badge de modèle IA :

| Œuvre | Catégorie | Auteur & dépôt | Licence |
| :--- | :--- | :--- | :--- |
| **WebGL Fluid Simulation** | Physique & FX | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **2048** | Mini-jeux | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **Boredom Blaster** | Mini-jeux | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL Water Simulation** | Physique & FX | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **Ocean Wave Simulation** | Mondes 3D | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D Fluid Particles** | Physique & FX | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **Fluid Paint Canvas** | UI créative | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN (js13k Winner)** | Mini-jeux | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core Minimalist Arcade** | Mini-jeux | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **T-Rex Dino Runner** | Mini-jeux | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX Retro Sound Designer** | UI créative | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY Systems Toy** | Cartes blanches | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **Pelican Bicycle IK Animation** | Benchmarks classiques | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH Series (31 Exhibits: Pelican SVG / Mythos Craft / Watch / Water Clock / Meteorite / Dust2)** | Benchmarks, 3D & Jeux | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **Curated MIT / CC0 / Apache-2.0 Classics (Flow, Trust, OutRun, Sketch.js, TexGen, Pac-Man, Chess AI, etc.)** | Toutes | **David Li, Nicky Case, Jake Gordon, Justin Windle, Mr.doob, Dale Harvey, Lauri Hartikka, etc.** | [MIT / CC0 / Apache-2.0](./public/works/outrun-racer/LICENSE) |

> Un grand merci à ces auteurs pour leur contribution à la communauté web ! Pour toute demande de retrait ou d'ajustement, contactez `zrannnnnl@gmail.com`.

## Démarrage rapide

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## Licence

[MIT](./LICENSE)
