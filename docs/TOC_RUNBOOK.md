# ToC 生成、验证与本地联调手册

以下命令从 ToC 仓库根目录运行。Node.js 和 npm 用于规则、数据生成和测试。素材提取还需 Python、`pypdf`、`lxml`、`Pillow`，并按脚本需要准备 Poppler 和 Tesseract。真实对战需要相邻的 `../server` 及其已安装的依赖。PoG 对照读取相邻的 `../paths-of-glory`。

## 按变更选择生成与验证步骤

| 改动 | 生成或核对 | 验证 |
| --- | --- | --- |
| PDF、Vassal 原件、图像 | 按下文顺序更新素材和索引，只运行受影响的步骤 | `python tools/validate_corpus.py` 核对当前版本的资产、卡面、区域和页数 |
| 纸图路线、地图属性、卡牌采纳数据 | 更新已核准的 CSV 或 `data/map-authority.json`、`data/verified-*.json` 等输入，再运行 `node tools/build-runtime-data.cjs`，复核生成的 `data.js` 和 `layout.js` | 地图改动运行 `python tools/validate_map_graph.py`，再运行数据与相关规则测试 |
| 纸质战役开局 | `node tools/build-paper-setup.cjs` 从补充规则转录生成 `data/paper-campaign-setup.json`，随后生成运行数据。`node tools/report-vassal-crosscheck.cjs` 更新差异报告 | 核对开局数据、场景和存档解析测试 |
| 规则或 FAQ | 更新处理器、状态机及对应的规则矩阵条目和行为测试 | 先跑相关测试，再跑 `npm test`。涉及覆盖矩阵时运行 `npm run test:audit` 并复核其写入的报告 |
| 状态机、随机、选项、客户端或 RTT 动作协议 | 核对 `rules.js`、建局表单、客户端和部署清单的改动 | 跑全套回归、固定轨迹回放，按影响范围做真实 server 对战和浏览器检查 |
| 项目文档 | 更新相关入口及链接 | 核对路径、命令、输出与当前代码一致 |

## 处理原始资料

1. 原件在 `sources/pdf/` 和 `TofC_v2.1_r2/`。输入更新后，用 `python tools/prepare_sources.py` 提取 PDF 嵌入文本、解析 Vassal、分类复制素材并更新清单。
2. PDF 变更后依次运行 `python tools/index_rules.py`、`python tools/ocr_pdf_backup.py`、`python tools/build_ai_rules.py`。直接核对图表原图，保留 PDF 页和印刷条款。原件不变时可以跳过 OCR。
3. 卡图变化时用 `python tools/ocr_cards.py` 更新候选。`python tools/bootstrap_csv.py` 会重建草表，包括把 `csv/edges.csv` 重置为空表。需要重做草表时，先保全人工确认的数据，并按[地图提取顺序](map/MAP_EXTRACTION_ASSESSMENT.md)重建和复核地图索引。查原始地图坐标可用 `python tools/lookup_zone.py 1690 1600`。
4. Vassal 存档变化时运行 `python tools/decode_vassal_saves.py`，再用 `node tools/report-vassal-crosscheck.cjs` 做解析和交叉核对。核对报告记载差异，纸质开局仍由补充规则和 FAQ 决定。

`node tools/build-rule-matrix.cjs` 是规则矩阵的初始化工具。其输出会覆盖 `data/rule-matrix.json`，脚本仍含初始的 `pending` 状态。更新条目时保留已核准的条款、处理器和测试索引。若需要重新生成矩阵，先同步脚本内的条目，再核对生成差异和 `test/source-policy.test.cjs`。

## 测试与回放

```powershell
node --test test/event-integration.test.cjs
npm test
node tools/playtest-machine.cjs --replay=data/playtest-traces/campaign-14327.json
```

第一条示范针对性测试，按改动替换测试文件。`npm test` 含黄金轨迹回放。轨迹失败时先对照首个动作或哈希差异，确认变化有规则依据后再执行 `npm run test:playthrough`。该命令会覆盖 `data/playtest-traces/campaign-14327.json`，复核差异后再跑全套。`npm run test:red` 用于历史全红基线，会写入基线报告。已有实现的回归使用 `npm test`。

## 在本地 server 验收

```powershell
.\tools\deploy-server.ps1 -ServerRoot (Resolve-Path ..\server).Path
node tools/verify-server-match.cjs
```

- 部署脚本将运行文件复制到 `../server/public/toc`，若 `../server/db` 存在则幂等注册 `toc`。执行前确认目标副本和本次新增的静态资源已在复制清单中。
- 冒烟脚本固定使用相邻的 `../server`，加载部署副本，使用独立 SQLite 数据库与回环地址，创建两个测试账号，让双方入座并通过 WebSocket 执行动作。结果写入 [`data/server-match-smoke.json`](../data/server-match-smoke.json)，检查双方动作、持久化状态和 replay。
- WebSocket 冒烟覆盖服务端协议。若改动页面、算子或卡区，再用两个独立浏览器会话核对地图、手牌、动作按钮、刷新及相关资源加载。涉及隐藏信息时也核对观察者视图。
