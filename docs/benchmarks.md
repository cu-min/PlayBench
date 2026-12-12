# PlayBench 题库与来源

这版将 435 件作品归为 76 张卡片，覆盖 6 个分类。其中 13 组含多个模型，另有一组生命游戏可对比模型和开源实现。旧作品的链接和 48 件无模型标注的开源作品保留。数字按 2026-12-12 的本地收录清单统计。

## 比较口径

- `topic` 表示题目，`variant` 表示题面或批次。卡片徽章是整个题组内去重后的模型标签数，进入详情后按题面显示可选版本数。相近作品、本站变体和不同批次单列。
- 过山车三种题面各 33 份。烟花有 18、17、16 份，蚁群有 17、17、16 份。天气卡片两种题面分别有 11 和 10 份。旋转七边形有三份原题和一份本站变体。更多七边形结果只链接至 [OneShotLM](https://oneshotlm.com/compare/bouncing-balls-heptagon/)，未计入本地数量。
- 名称按上游请求模型或展示名归一化。Codex 指本站这次制作使用的工具。上游的实际模型字段、工具和思考档位在可用时写入 [来源记录](bench-sources.json)。部分运行没有返回实际型号，如工具报告与请求名有差异，应查运行回执。不能据此推断严格的能力排名。
- 每次默认只运行当前作品。选择双屏会重新加载两个独立沙盒。不同页面的初始化时间、随机种子、WebGL 表现可能不同。手机为上下排布。
- `src/data/popularity.json` 默认无样本，热门沿用策展顺序。可将仅来自本站、限定时间范围的 Caddy JSON 日志通过标准输入送给 `npm run popularity`。只统计符合条件的 iframe 打开次数，排除已知探测工具、爬虫及封面请求。重复加载和双屏会分别计数。加 `-- --apply` 才会更新本地的日期与作品 ID 汇总，空结果不会覆盖旧快照。首页按题组累加，平局按推荐顺序。禁止把原始日志放进仓库。

## 来源与改动 / Credits and modifications

- [NAGI BENCH](https://bench.nagi.fun/) · [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data and artifacts © NAGI STUDIO and contributors. SVGs are embedded as images. Some water-clock scripts and styles are bundled inline. Each new directory includes LICENSE-DATA.
- [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · MIT. The heptagon canvas scales to fit the viewport. Physics is unchanged. Pelican SVGs run as images.
- [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · MIT. Three.js imports use shared local bundles, including addons where required. Each version includes its own [Three.js](https://github.com/mrdoob/three.js) MIT license under `public/vendor/three/`.
- [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · MIT. The weather API is replaced by a recorded Berlin snapshot for 2026-07-19 from [Open-Meteo](https://open-meteo.com/en/licence) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This is historical data.
- New packages include screenshots and a restrictive content security policy. External fonts are removed where necessary. Source links point to the exact revision. Original licenses remain alongside the works.
- The existing [Guitar](https://github.com/1j01/guitar) exhibit now includes six outputs compiled with CoffeeScript 2.7.0, the local [Ace 1.2.3](https://github.com/ajaxorg/ace/tree/v1.2.3) editor and its license. The bundled tabs and impulse allow playback without granting same-origin access.

## 手动增量更新

1. 使用 Node.js 24 和 curl，在项目根目录执行 `npm run sources:check`。脚本比较 [已复核版本](bench-revisions.json) 与四个公开仓库的当前目录，列出新增或修改的候选路径。`npm run sources:check -- --json` 输出逐仓库 JSON。网络失败、限流或目录被截断都会返回非零状态。检查没有定时器，不会抓取可执行内容或自动发布。
2. 核对候选的许可证、来源、模型、题面、依赖和运行回执。保留一个模型在同一题面的一次代表作。新题组在 `src/topics.ts` 增加双语名称和分类。新提示词单列 `variant`，补充双语名称。无法确认再分发权时只保留外部链接。
3. 在仓库外准备批次目录。`catalog.json` 为 [works.json](../src/data/works.json) 中新增作品对象的数组，`bench-sources.json` 为按 ID 索引的对应记录，`works/<id>/` 内含 index.html、cover.jpg、LICENSE 或 LICENSE-DATA，按需附 scene.svg、DATA.txt。封面用 16:9 浏览器实拍。入口和 SVG 的 SHA-256 以 UTF-8、LF 换行计算，sourceHash 取上游源文件，questionHash 取题面或上游回执，caseHash 记录 NAGI 双语题面。共享依赖必须先单独复核、保留许可证并放进 `public/vendor/three/`。
4. 在隔离浏览器里用与站内相同的 iframe 权限逐件加载，检查异常、空白、外部依赖与实际交互。用 `npm run sources:import -- <批次目录>` 预检。通过后加 `--apply` 只写入本地新目录和清单。导入器拒绝覆盖已有 ID。它不会替代代码审查。
5. 更新多语言 README 和来源说明，复核所有变更后再推进对应来源的版本号。执行 `npm run build` 和 `npm run check`，在根路径和子路径实测筛选、双屏和返回画廊。生产发布需另行授权。
