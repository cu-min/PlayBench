<h1 align="center">PlayBench</h1>

<p align="center">
  <b>Galería minimalista de experiencias interactivas 2D/3D con IA.</b><br/>
  Sin prompts · Sin registro · Haz clic y juega al instante en un escenario aislado.
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ja.md">日本語</a> ·
  <a href="./README.ko.md">한국어</a> ·
  <b>Español</b> ·
  <a href="./README.fr.md">Français</a>
</p>

<p align="center">
  <a href="https://cu-min.github.io/PlayBench/"><b>Demo en vivo → cu-min.github.io/PlayBench</b></a>
</p>

<p align="center">
  <img src="./docs/preview.png" alt="Vista previa de PlayBench" width="880" />
</p>

## Características

- **Juega en 3 segundos** — Sin cuentas, sin anuncios y sin muros de texto.
- **449 obras interactivas en 6 categorías** — Benchmarks clásicos, Mundos 3D, Física y FX, Minijuegos, UI creativa e Ideas libres.
- [Comparación en paralelo, fuentes y créditos](./docs/benchmarks.md) · [LLM Test Bench](https://github.com/Techdread/llm-test-bench) · [NAGI BENCH](https://bench.nagi.fun/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · [Open-Meteo](https://open-meteo.com/)
- **Filtro por modelo y comparación por tema** — Cambia entre modelos de IA en el mismo reto con un solo clic.
- **Sandbox estricto y despliegue 100 % estático** — Compatible sin configuración con GitHub Pages, Cloudflare Pages, Vercel o Nginx.

## Agradecimientos a proyectos Open Source

PlayBench incluye con orgullo estas queridas obras **open-source (MIT / BSD-3-Clause / CC0-1.0)**, conservando intactos sus avisos de derechos de autor y archivos `LICENSE` originales (sin etiqueta de modelo IA para evitar confusiones):

| Obra | Categoría | Autor y repositorio | Licencia |
| :--- | :--- | :--- | :--- |
| **WebGL Fluid Simulation** | Física y FX | **Pavel Dobryakov** — [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | [MIT](./public/works/webgl-fluid/LICENSE) |
| **2048** | Minijuegos | **Gabriele Cirulli** — [gabrielecirulli/2048](https://github.com/gabrielecirulli/2048) | [MIT](./public/works/game-2048/LICENSE.txt) |
| **Boredom Blaster** | Minijuegos | **Mauricio Moya** — [maumoya/boredom-blaster-play](https://github.com/maumoya/boredom-blaster-play) | [MIT](./public/works/boredom-blaster/LICENSE) |
| **WebGL Water Simulation** | Física y FX | **Evan Wallace** — [evanw/webgl-water](https://github.com/evanw/webgl-water) | [MIT](./public/works/webgl-water/LICENSE) |
| **Ocean Wave Simulation** | Mundos 3D | **David Li** — [dli/waves](https://github.com/dli/waves) | [MIT](./public/works/ocean-waves-3d/LICENSE) |
| **3D Fluid Particles** | Física y FX | **David Li** — [dli/fluid](https://github.com/dli/fluid) | [MIT](./public/works/fluid-box-3d/LICENSE) |
| **Fluid Paint Canvas** | UI creativa | **David Li** — [dli/paint](https://github.com/dli/paint) | [MIT](./public/works/fluid-paint/LICENSE) |
| **UNDERRUN (js13k Winner)** | Minijuegos | **Dominic Szablewski** — [phoboslab/underrun](https://github.com/phoboslab/underrun) | [MIT](./public/works/underrun-arcade/LICENSE.md) |
| **Core Minimalist Arcade** | Minijuegos | **Hakim El Hattab** — [hakimel/Core](https://github.com/hakimel/Core) | [MIT](./public/works/core-arcade/LICENSE) |
| **T-Rex Dino Runner** | Minijuegos | **Chromium / wayou** — [wayou/t-rex-runner](https://github.com/wayou/t-rex-runner) | [BSD-3-Clause](./public/works/trex-runner/LICENSE) |
| **ZzFX Retro Sound Designer** | UI creativa | **Frank Force** — [KilledByAPixel/ZzFX](https://github.com/KilledByAPixel/ZzFX) | [MIT](./public/works/zzfx-synth/LICENSE) |
| **LOOPY Systems Toy** | Ideas libres | **Nicky Case** — [ncase/loopy](https://github.com/ncase/loopy) | [CC0-1.0](./public/works/loopy-systems/LICENSE.txt) |
| **Pelican Bicycle IK Animation** | Benchmarks clásicos | **zhangdongbinxiaoerduo** — [zhangdongbinxiaoerduo/pelican-bicycle](https://github.com/zhangdongbinxiaoerduo/pelican-bicycle) | [MIT](./public/works/pelican-ik-2d/LICENSE) |
| **NAGI BENCH Series (31 Exhibits: Pelican SVG / Mythos Craft / Watch / Water Clock / Meteorite / Dust2)** | Benchmarks, 3D y Juegos | **NAGI STUDIO** — [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) | [CC BY 4.0](./public/works/pelican-svg-claude/LICENSE-DATA) |
| **Curated MIT / CC0 / Apache-2.0 Classics (Flow, Trust, OutRun, Sketch.js, TexGen, Pac-Man, Chess AI, etc.)** | Todas | **David Li, Nicky Case, Jake Gordon, Justin Windle, Mr.doob, Dale Harvey, Lauri Hartikka, etc.** | [MIT / CC0 / Apache-2.0](./public/works/outrun-racer/LICENSE) |

> Muchas gracias a sus autores por compartir estas joyas con la comunidad. Si algún autor prefiere enlace externo o retirada, escríbenos a `zrannnnnl@gmail.com`.

## Inicio rápido

```bash
git clone https://github.com/cu-min/PlayBench.git
cd PlayBench
npm install
npm run dev
```

## Licencia

[MIT](./LICENSE)
