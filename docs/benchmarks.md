# PlayBench 题库与来源

2026-12-12 的本地版本共 449 件作品、85 张卡片、6 个分类、13 组多模型对比，覆盖 99 个模型标签。鹈鹕骑车合并后题组数减少，原有作品链接保留。另有一组生命游戏可对比模型与开源实现，一组双摆可切换两种实现。

## 热门顺序与分享

首页和各分类共用 [推荐顺序](../src/curation.ts)。经典题参考 [Simon Willison 的骑车鹈鹕](https://simonwillison.net/tags/pelican-riding-a-bicycle/)、[AI Test Museum](https://aitestmuseum.com/)、[KCORES LLM Arena](https://github.com/KCORES/kcores-llm-arena) 及已收录题库。先排跨来源反复出现的题，再结合可比较版本的丰富程度和玩法选取代表题。角标仅表示当前类别的推荐顺序。没有可比的全网点击数。各题目的模型顺序便于跨厂商切换，不能当作分数。

鹈鹕骑车合并了 88 件作品、82 个去重模型标签，细分海边骑行、极简 SVG、另一批极简测试、动态版、相近实现。旧 ID 保留。本站另制作了四维超立方体弹球、体素樱花塔、地火往返。地火往返使用共面圆轨道与简化转移轨道，天体大小和屏幕投影仅作示意。

搜索框旁的“筛选”中可指定模型、排序及多模型题目。卡片分享当前展示的版本，舞台分享选中的一个或两个版本。先在弹窗确认封面和模型，再点链接框或“复制链接”。`#/work/<id>?vs=<id>` 保留主副顺序，第二个 ID 必须属于同组。链接沿用当前站点根路径，移除原始查询参数。分享不保存运行进度或随机种子，预览链接仅本机可用。

## 比较口径

- `topic` 表示题目，`variant` 表示题面或批次。卡片徽章是整个题组内去重后的模型标签数，进入详情后按题面显示可选版本数。相近作品和不同批次单列。
- 过山车三种题面各 33 份。烟花有 18、17、16 份，蚁群有 17、17、16 份。天气卡片两种题面分别有 11 和 10 份。旋转七边形有三份原题和一份相近实现。更多七边形结果只链接至 [OneShotLM](https://oneshotlm.com/compare/bouncing-balls-heptagon/)，未计入本地数量。
- 名称按上游请求模型或展示名归一化。Codex 作品按创作时所选的模型和思考档位标注。上游的实际模型字段、工具和思考档位在可用时写入 [来源记录](bench-sources.json)。部分运行没有返回实际型号，如工具报告与请求名有差异，应查运行回执。不能据此推断严格的能力排名。
- 每次默认只运行当前作品。选择双屏会重新加载两个独立沙盒。不同页面的初始化时间、随机种子、WebGL 表现可能不同。手机为上下排布。
- `src/data/popularity.json` 默认无样本，热门沿用策展顺序。可将仅来自本站、限定时间范围的 Caddy JSON 日志通过标准输入送给 `npm run popularity`。只统计符合条件的 iframe 打开次数，排除已知探测工具、爬虫及封面请求。重复加载和双屏会分别计数。加 `-- --apply` 才会更新本地的日期与作品 ID 汇总，空结果不会覆盖旧快照。导入有效数据后额外提供“本站热度”，按题组累加，平局按推荐顺序。禁止把原始日志放进仓库。

## 来源与改动 / Credits and modifications

- [NAGI BENCH](https://bench.nagi.fun/) · [nagi-studio/nagi-bench](https://github.com/nagi-studio/nagi-bench) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data and artifacts © NAGI STUDIO and contributors. SVGs are embedded as images. Some water-clock scripts and styles are bundled inline. Each new directory includes LICENSE-DATA.
- [NeuroStack](https://github.com/neurostack-lab/llm-hype-tests) · MIT. The heptagon canvas scales to fit the viewport. Physics is unchanged. Pelican SVGs run as images.
- [Rollercoaster Bench](https://github.com/gvastethecreator/rollercoaster-bench) · MIT. Three.js imports use shared local bundles, including addons where required. Each version includes its own [Three.js](https://github.com/mrdoob/three.js) MIT license under `public/vendor/three/`.
- [Weather Card Benchmark](https://github.com/2nd1st/weather-card-benchmark) · MIT. The weather API is replaced by a recorded Berlin snapshot for 2026-07-19 from [Open-Meteo](https://open-meteo.com/en/licence) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This is historical data.
- New packages include screenshots and a restrictive content security policy. External fonts are removed where necessary. Source links point to the exact revision. Original licenses remain alongside the works.
- The existing [Guitar](https://github.com/1j01/guitar) exhibit now includes six outputs compiled with CoffeeScript 2.7.0, the local [Ace 1.2.3](https://github.com/ajaxorg/ace/tree/v1.2.3) editor and its license. The bundled tabs and impulse allow playback without granting same-origin access.

- [LLM Test Bench](https://github.com/Techdread/llm-test-bench/tree/5546dc4a44ac254382cc926828866ef456c20db0/_showcase) · MIT, © 2026 LLM Test Bench contributors. Seven showcase entries were bundled with local Three.js libraries or an SVG wrapper. The cycling animation names a harness only, so no exact model is attributed. The entries include source references, licenses and fresh covers.

Some exhibits include compatibility edits for sandboxed frames, sizing, startup timing, shaders and local assets. Four water clocks share a byte-identical, integrity-checked WebAssembly binary in production. Each exhibit creates its own instance. Some legacy works have external trackers, remote fonts and automatic playback removed. The Flowers exhibit uses local copies of Bootstrap 4.6.2, Popper 1.16.1, jQuery 3.7.1 and FileSaver.js 2.0.5 with licenses in `public/vendor/flowers/`. Treat the gallery as an interactive demonstration. These edits can affect rendering and behavior.

## 本机验证

入口 JS、CSS、共享 WebAssembly 模块以及作品目录中大于等于 64 KiB 的 HTML、脚本、样式和 SVG 同时生成 Brotli 与 gzip 文件。自建服务器通过 [Caddy 的预压缩选项](https://caddyserver.com/docs/caddyfile/directives/file_server) 按请求协商格式。仅带内容哈希的入口资源适合长期缓存。封面和作品的固定地址可能更新。

构建时用 sharp 在 `dist/previews/` 生成最大 480 × 270 的 WebP 覆盖全目录，线上无需安装图像处理服务。开发预览和缩略图失败时使用原图。Tailwind 仅扫描站点源码与入口，展品的样式在各自沙盒内加载。

构建后运行 `npm run check` 和 `npm run check:load`。前者逐张解码缩略图，并检查平均体积不超过 12 KiB，首页 HTML、图标和入口资源合计 gzip 后不超过 96 KiB。后者在 127.0.0.1 单独启动 Vite 预览服务，依次发起 10、50、100 路并发，每路顺序读取首页、资源包、封面及作品。检查状态码及字节数，测试完成后关闭专用服务。该测试不包含公网网络传输、CDN 缓存或用户设备上的 WebGL 渲染。

水运仪象台的四份导出文件在源码目录保留内嵌模块。构建阶段验证二进制摘要，生成带内容哈希的独立文件。主页面只响应指定作品窗口发来的固定消息，短暂复用同一份校验过的二进制。直接打开作品时从相对路径加载。沙盒、物理状态与交互独立。

GLM 5.3 Flash 版原始导出仅提供逐帧渲染接口。本站为该作品补接播放时钟，复用原有物理、镜头和字幕逻辑。隐藏时暂停计时，重播时重建物理世界。

- 本机安装 Chrome 后，执行 `npm run check:browser` 测试子路径、手机和桌面布局、中英文、键盘操作、分享与复制失败、筛选、双屏和单侧断网重试。axe 只检查站点外壳。
- `npm run check:delivery` 验证四件作品和双屏只请求一次共享模块，并测试直达链接、触控视口的像素上限与页面隐藏后的帧循环。需要支持 WebGL 的 Chrome。
- `npm run check:exhibits` 逐件打开作品，检查资源、脚本错误、沙盒属性及画面是否可能空白。可在 `--` 后传入作品 ID。默认使用 390 × 844 触控视口。设置环境变量 `PB_DESKTOP=1` 后复测 1280 × 800。两次应串行运行，降低显存峰值。结果只覆盖启动时的可观察行为。

## 手动增量更新

1. 使用 Node.js 24 和 curl，在项目根目录执行 `npm run sources:check`。脚本比较 [已复核版本](bench-revisions.json) 与五个公开仓库的当前目录，列出新增或修改的候选路径。`npm run sources:check -- --json` 输出逐仓库 JSON。网络失败、限流或目录被截断都会返回非零状态。检查没有定时器，不会抓取可执行内容或自动发布。
2. 核对候选的许可证、来源、模型、题面、依赖和运行回执。保留一个模型在同一题面的一次代表作。新题组在 `src/topics.ts` 增加双语名称和分类。新提示词单列 `variant`，补充双语名称。无法确认再分发权时只保留外部链接。
3. 在仓库外准备批次目录。`catalog.json` 为 [works.json](../src/data/works.json) 中新增作品对象的数组，`bench-sources.json` 为按 ID 索引的对应记录，`works/<id>/` 内含 index.html、cover.jpg、LICENSE 或 LICENSE-DATA，按需附 scene.svg、DATA.txt。封面用 16:9 浏览器实拍。入口和 SVG 的 SHA-256 以 UTF-8、LF 换行计算，sourceHash 取上游源文件，questionHash 取题面或上游回执，caseHash 记录 NAGI 双语题面。共享依赖必须先单独复核、保留许可证并放进 `public/vendor/three/`。
4. 在隔离浏览器里用与站内相同的 iframe 权限逐件加载，检查异常、空白、外部依赖与实际交互。用 `npm run sources:import -- <批次目录>` 预检。通过后加 `--apply` 只写入本地新目录和清单。导入器拒绝覆盖已有 ID。它不会替代代码审查。
5. 更新多语言 README 和来源说明，复核所有变更后再推进对应来源的版本号。执行 `npm run build` 和 `npm run check`，在根路径和子路径实测筛选、双屏和返回画廊。

## 版本发布

完成修改并通过检查后，将本次改动提交到 GitHub 主分支，确认 Pages 构建与发布结果。同一版本同步发布到生产站，按版本需要同步服务配置。先备份当前版本，再校验增量文件，最后切换入口。保留上一版资源，避免正在浏览的页面失效。在生产站和子路径分别核对作品、双屏分享、缩略图及返回首页。纯静态更新无需重启服务。

## 自建静态站发布

GitHub Pages 仍由主分支的发布流程构建。自建站可在 Linux 和 Python 3.11 以上使用 `scripts/publish-static.py`。先执行 `python3 -B scripts/test-publish.py` 在临时目录验证。不要在真实站点演练故障。

1. 用同一份提交构建并自检。只从可信构建包生成 `manifest.json`，内容是所有发布文件的相对路径到 SHA-256 的映射。路径使用正斜线。与上一版比对，把新增及变动文件按原目录放入 `updates/`。检查每个压缩文件与原件同步。禁止复用带哈希的路径覆盖旧内容。
2. 在站点根目录以外、同一文件系统上创建私有的版本目录，校验上传文件和脚本的摘要。在版本目录执行 `python3 publish-static.py check <站点绝对路径> <上版入口摘要>`，再将 `check` 改为 `publish`。脚本保留挂载目录，在 `before/` 建立硬链接快照。所有后续写入都必须创建新文件再原子替换，直接写旧文件会同时改坏快照。
3. 发布中途发生可捕获的写入错误时自动恢复。发布后复验入口、作品、共享模块、压缩协商及子路径。需要恢复时在同一版本目录使用 `rollback` 和相同的站点路径及上版摘要。新哈希资源保留供已打开的页面使用。冲突时停止，先核实当前版本。快照不是异机备份。
