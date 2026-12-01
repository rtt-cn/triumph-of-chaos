# ToC 测试契约

本套测试针对 `docs/DEVELOPMENT_PLAN.md` 的完整 16 回合战役。RTT 入口与状态机按 PoG 和 `../paths-of-glory/MODULE_SERVER_PROTOCOL.md` 的接口运行；ToC 独有机制位于 `lib/`。所有测试为 Node 内置 `node:test`，不依赖第三方测试框架。

## 运行方式

```powershell
npm test
npm run test:audit
```

- `npm test` 是当前实现的回归命令，包含固定整局轨迹的回放。
- `npm run test:red` 用于[历史全红基线](TEST_RED_BASELINE.md)，会检查是否每项测试都因目标实现缺失而失败，并更新该报告。
- `npm run test:audit` 检查开发规划所列模块是否都有测试文件，且没有 `.skip`、`.todo`、`.only`，并更新 `docs/TEST_COVERAGE_AUDIT.md`。

## 约定的接口边界

| 层 | 约定 |
|---|---|
| RTT | `rules.js` 导出 `roles/scenarios/setup/view/action`，角色为 `RED/WHITE`，完整战役场景为 `Campaign`；视图的 `actions` 只给当前玩家。 |
| PoG 通用层 | `lib/pog-core.js` 的随机、洗牌、排序集合/映射、撤销与隐藏信息揭示尽量逐函数与 PoG 对照；PoG 的 AP/CP 数值规则不进入 ToC。 |
| 数据 | `data.js` 保留 221 张图面记录。45 张领袖图对应 44 个规则身份，Archduke Wilhelm 的换色图面保留但不增加牌库条目。 |
| 规则 | `data/rule-matrix.json` 记录规则号、PDF 页、FAQ 覆盖、处理器和测试 ID；FAQ 是唯一勘误依据，未更正事项依规则书，卡面按原图。 |
| 地图 | 运行图只使用 `csv/edges.csv` 有纸图截图的 `confirmed_visual` 边。二次识别仍不能确认的候选不授予移动、SR 或补给通路。 |
| Vassal | `tools/parse-vassal-setup.cjs` 将 14 份已解码存档与 PieceSlot、图像及坐标相连，并报告与纸图/FAQ 的差异；存档本身不裁决规则。 |
| 客户端与部署 | 根目录 RTT 文件以及 `../server/public/toc/` 的可装载副本同时测试；`about.html` 为 server 必需文件。 |

## 测试数据与证据

- `test/fixtures/base-state.json` 是小型状态夹具，专用于单元规则断言，不代表正式战役开局。
- 卡牌图面测试的 ID 来自 `csv/cards.csv`，图面验收与可执行效果分开验证。行动牌效果断言见 [`test/action-events.test.cjs`](../test/action-events.test.cjs)，逐卡分支覆盖与缺口见[战役审核](CAMPAIGN_IMPLEMENTATION_REVIEW.md)。
- CRT、SR、堆叠数值取自 `docs/rules/PLAYAIDS_TABLES.md`；FAQ 修正取自 `docs/rules/ERRATA_SUMMARY.md` 和源 PDF。原始图表仍是最终校核对象。
- `test/support/campaign-driver.cjs` 只用 RTT `setup/view/action` 推动完整战役，避免为了测试在正式规则模块增加自动打牌接口。

## 推进到绿灯的顺序

先完成规则矩阵、纸图数据和 Vassal 开局解析，再实现 PoG 通用层与 RTT 骨架，随后逐模块解锁卡牌、政治、派系、战斗、后勤和胜利。每实现一个模块，应运行对应测试，并复查失败原因，避免只为了让断言通过而改写来源规则。最后运行完整战役、全部选项组合以及 server 双人会话测试。
