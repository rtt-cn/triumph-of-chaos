# ToC 开发知识索引

按本次改动找对应的来源、实现和测试。移植阶段见[兵棋移植流程](RTT_PORTING_WORKFLOW.md)，命令和生成物见[操作手册](TOC_RUNBOOK.md)。

| 改动领域 | 先读 | 继续查 |
| --- | --- | --- |
| 规则版次、来源冲突、术语 | [实施裁决](HUMAN_REVIEW.md)、[AI 规则导航](rules/AI_RULES_OVERVIEW_EN.md)、[英文规则总集](rules/AI_RULES_EN.md) | [PDF 原件](../sources/pdf/)、[勘误摘要](rules/ERRATA_SUMMARY.md)、[FAQ 语义](rules/FAQ_SEMANTIC_DECISIONS.md)、[规则矩阵](../data/rule-matrix.json) |
| 地图、路线、区域、补给源 | [地图分析](map/VASSAL_MAP_ANALYSIS.md)、[提取与复核](map/MAP_EXTRACTION_ASSESSMENT.md) | [`csv/edges.csv`](../csv/edges.csv)、[`data/map-authority.json`](../data/map-authority.json)、[`lib/map.js`](../lib/map.js)、[地图测试](../test/map.test.cjs) |
| 场景开局、算子、堆叠与轨道 | [补充规则 §14.1 所在转录](rules/source-text/supplement.md)、[Vassal 存档说明](../data/vassal-saves/README.md) | [纸质开局数据](../data/paper-campaign-setup.json)、[Vassal 交叉核查](../data/vassal-campaign-crosscheck.json)、[存档解析测试](../test/vassal-setup.test.cjs) |
| 行动牌、政治牌、领袖 | [卡牌来源](cards/CARD_SOURCES.md)、[行动牌语义](cards/ACTION_TEXT_ANALYSIS.md)、[行动牌效果测试规划](cards/ACTION_EFFECT_TEST_PLAN.md)、[领袖规则](cards/LEADER_RULE_ANALYSIS.md) | [图面验收记录](../data/card-face-acceptance.json)、[逐卡契约](../test/fixtures/action-event-contracts.txt)、[事件处理器](../lib/action-events.js)、[逐卡行为测试](../test/action-events.test.cjs)、[RTT 事件测试](../test/event-integration.test.cjs) |
| 战役阶段、战斗、后勤、选项 | [开发规划](DEVELOPMENT_PLAN.md)、[辅助表转录](rules/PLAYAIDS_TABLES.md)、[战役审核及缺口](CAMPAIGN_IMPLEMENTATION_REVIEW.md) | [战役状态机](../rules.js)、[规则模块](../lib/)、[战役测试](../test/campaign.test.cjs)、[FAQ 局面测试](../test/faq-semantics.test.cjs)、[选项测试](../test/options.test.cjs) |
| RTT 接口、PoG 复用、客户端 | [PoG 对照](POG_COMPARISON.md)、[RTT 模组协议](../../paths-of-glory/MODULE_SERVER_PROTOCOL.md)（相邻仓库） | [本地 server](../../server/server.js)（相邻仓库）、[PoG 对照测试](../test/pog-core.test.cjs)、[RTT 测试](../test/rtt.test.cjs)、[客户端测试](../test/client.test.cjs) |
| 验收记录、整局日志、真实对战 | [测试契约](TEST_CONTRACTS.md)、[覆盖审计](TEST_COVERAGE_AUDIT.md)、[实现状态](IMPLEMENTATION_STATUS.md)、[游玩测试机](PLAYTEST_MACHINE.md) | [固定轨迹](../data/playtest-traces/README.md)、[双账号联调脚本](../tools/verify-server-match.cjs)、[联调报告](../data/server-match-smoke.json) |

## 维护方式

Worker 移植整局联调发现与修复依据见 [Worker 战役联调记录](WORKER_CAMPAIGN_FINDINGS.md)，包含中立大国控制权、政治归属回退和黄金轨迹首差异审核。

PoG 与 ToC 在本地 Rust 后端的行动牌逐步截图、选择状态修复与验收范围见 [行动交互对照](POG_ACTION_INTERACTION_QA.md)。

- 来源裁决改变时，先更新[实施裁决](HUMAN_REVIEW.md)或对应的专题语义文档，再同步数据、规则矩阵和测试。保留原来的证据及改判理由。
- 新的长期约定和重复遇到的操作问题，写进对应专题或[操作手册](TOC_RUNBOOK.md)，在本页加入口。测试轮次、临时假设和未确认差异记录在规划或审核文档。
- 文档中的测试统计和缺口对应其记录日期。判断当前行为时，读取本次工作树的实现与测试输出。
