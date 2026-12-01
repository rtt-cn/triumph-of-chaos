# Triumph of Chaos → Rally the Troops：完整战役开发规划

更新：2026-10-21。目标是在相邻的 `server` 上实现 ToC 独立模组。**与 PoG 行为一致的机制，逐函数参照本地 PoG 实现；ToC 多出的政治、派系、路线、后勤等规则再组织独立模块。**完整 16 回合战役和其测试是主交付，1918 入门场景以后可复用同一引擎生成。

## 已确定的来源与裁决

| 领域 | 实施依据 | 处理方式 |
|---|---|---|
| 通用规则 | FAQ 是**唯一勘误及争议裁决依据**；未被 FAQ 更改的机制继续读取 v2.3 Rulebook、Supplement、Play Aids。 | 每个处理器记录原规则号、FAQ 页；FAQ 覆盖冲突旧文。PoG 和玩家讨论不裁决 ToC 规则。 |
| 卡牌 | **卡面**决定卡号、名称、CV 与效果；FAQ 明确更正的文字/时机优先。 | Bluff/Influence 按卡面编号和名称。卡面图像可作为最终素材；221 张逐张转录，OCR 只用于辅助定位。 |
| 地图 | **纸质地图**决定地名、地形和连线。 | Vassal 多边形用于点击与位置查询；`zone-###` 为稳定内部键。图像不确定项再独立提取一次，仍不确定便暂不建边或填规则属性，并记录影响。 |
| Vassal | 用于分析旧模组的摆放、算子、卡槽和部件状态。 | 解码存档并与 `buildFile` 配对，但不以旧模组推翻纸图或 FAQ。 |
| 范围 | 完整战役、完整逻辑、全部明确可选规则。 | 开局至第 16 回合端到端测试；可选项在建局时冻结。 |
| 许可 | 用户确认已获得设计师许可。 | 研发与部署不再等待许可决策；发布资料记录授权范围与署名。 |

依据入口：[英文规则总集](rules/AI_RULES_EN.md)、[FAQ 摘要](rules/ERRATA_SUMMARY.md)、[卡面目录](cards/CARD_SOURCES.md)、[地图评估](map/MAP_EXTRACTION_ASSESSMENT.md)。目前 `csv/edges.csv` 有 **356 条附裁图的确认边**、覆盖 305/308 区域；并未证明全图邻接完整。卡牌和算子 CSV 仍是转录草表，不能直接生成正式规则数据。

## PoG 复用边界

PoG 源码位于 `../paths-of-glory`，RTT 约定见其 [`MODULE_SERVER_PROTOCOL.md`](../../paths-of-glory/MODULE_SERVER_PROTOCOL.md)。把行为相同的函数移到 ToC 目录，记录来源函数和版本，用多 seed 同输入对照测试证实输出一致。模组部署不应依赖 PoG 的相对路径。

| 层 | 照 PoG 逻辑复用 | ToC 专属改动 |
|---|---|---|
| RTT 接口 | `rules.js` 的 `exports.setup/view/action`，`states[state].prompt/action`，合法 action 枚举，`active/result/log`；客户端 `on_init/on_update/send_action`。 | RED/WHITE 角色，政治与后勤交互态，16 回合终止。 |
| 确定性基础 | `random`、`roll_die`、`shuffle`、排序集合/映射、日志、`push_undo/pop_undo/clear_undo`、按角色过滤手牌的 `view`。 | 秘密政治投标、PC 选择与秘密 RS 分配的揭示/撤销边界。 |
| 卡循环 | 手牌/牌库/弃牌/移出区，事件/OPS/SR/RS 选择，先决条件及逐卡处理器模式。 | 1918/1919/1920 入牌、三政治盒、66 PC、Bluff/Influence、领袖牌、FAQ 末两轮限制；卡键含阵营/类型。 |
| 行动与战斗流程 | 激活→移动→攻击→骰/CRT→损失→撤退的状态组织；先生成合法候选再展示，掷骰与日志可重放。 | 以 ToC 的道路、地形、领导、阵营、补给、CRT 及撤退谓词替换具体判定。 |
| 数据与界面 | `data.js`、`layout.js`、地图和棋子层、卡牌图、创建页选项的结构。 | 308 多边形、类型化连接，政治盒、FCM、PIT、RC/VP、部队池与纸图坐标。 |
| Server | 同 seed 回放、观察者视图、刷新/断线、`server/public/{title_id}` 注册。 | 可选规则序列化、ToC 胜利结果和阶段提示。 |

PoG 的 AP/CP 参战状态、战壕、强制进攻、战争状态、两方控制位图、地图边、卡效果、CRT 和补给结果不能当作 ToC 规则复制；详见 [对照表](POG_COMPARISON.md)。PoG 数据表的形状可参考，`paths-of-glory/tools` 中没有可直接搬用的通用 `data.js` 生成器，ToC 需要自己的数据编译脚本。

## 目标代码结构

```text
rules.js                     RTT 入口与阶段状态机
data.js / layout.js          由核准 CSV 生成的规则数据、纸图坐标
play.html / play.js / play.css / create.html / title.sql
lib/pog-core.js              经 PoG 对照测试的相同行为工具
lib/map.js                   ToC 路线、地形、控制与通行谓词
lib/politics.js              三盒、PC、IP、FCM、PIT
lib/factions.js              18 派系与征服/地区限制
lib/cards.js                 AC/PC/Leader 牌循环与事件注册
lib/combat.js                ToC 激活、战斗、损失、撤退
lib/logistics.js             补给、SR、RC、RS、腐败、修复/重建
lib/victory.js               即时和第 16 回合胜利
lib/options.js               可选规则注册与互斥校验
tools/                       数据提取/生成和 Vassal 解析
test/                        全战役、FAQ、逐卡、选项、RTT 测试
```

`lib/pog-core.js` 只容纳行为与 PoG 相同的基础函数。ToC 新模块使用显式输入/输出，由 `rules.js` 协调；各处理器保存规则号、FAQ 页、卡面或地图裁图引用，便于覆盖统计。

## 开发顺序与验收

| 顺序 | 工作包 | 可验收交付 |
|---|---|---|
| 1 | **规则/数据冻结**：FAQ 每条修正登记规则矩阵；按卡面转录 110 AC、66 PC、45 领袖图并查 FAQ；纸图不确定区域与路线作第二次独立提取。 | 规则/卡/地图字段可追到页或图；仍不清晰的地图项不进入执行图，影响有清单。 |
| 2 | **Vassal 存档解析**：已完成 `!VCSK` 解码；继续解析 piece/stack/deck/board/GlobalProperty，结合 `buildFile` PieceSlot 与图像映射到地图坐标，比较 14 份存档。 | 带原记录索引的完整战役初始摆放表；与纸质地图及 FAQ 冲突处以纸图/FAQ 为准。 |
| 3 | **PoG 通用骨架**：RTT 文件、`setup/view/action`、随机、日志、撤销、手牌隔离、交互状态机。 | server 可创建 RED/WHITE 完整战役局；同 seed 同动作流重放一致；观察者不见隐藏信息。 |
| 4 | **完整战役主循环**：16 回合、年份卡组、政治、行动、移动、战斗、后勤、计分先串通，再细化各子规则。 | 从完整战役布置走到第 16 回合，所有必选阶段可自动结算，无手工记账。 |
| 5 | **ToC 专属全逻辑**：18 派系、FCM/PIT、RC/RS/SR、白军会师、远东、内斗、波兰和平、中央同盟撤离、领袖/特殊资产、全部卡事件和胜负条件。 | FAQ 矩阵、卡表与处理器一一对应；各规则有正反测试；全部胜利路径可到达。 |
| 6 | **可选模块与 UI**：实现下表全部选项；呈现地图、牌、图表及规则依据。 | 单项开/关与关键组合测试通过；互斥政治模式无法同时选择；保存/回放后选项不变。 |
| 7 | **全战役与 server 集成**：固定 seed 的 1→16 回合剧本、双方动作、异常动作、刷新/断线/撤销/观察者。 | 全战役端到端测试与逐规则覆盖报告通过；在 `server/public/toc` 本地完成双人验收。 |

## 全部明确可选规则：独立模块

缺省按 FAQ 校正的基本战役。政治简化方案是互斥枚举，其余为独立布尔项；`strict_in_fighting` 与 `no_in_fighting` 互斥。

| 建局键 | 来源 | 行为 |
|---|---|---|
| `leader_cards` | Rulebook §12.8 | 首领牌代替通用能力；先厘清 45 图/44 组件差异。 |
| `optional_setup` | Supplement §14.1 | 战役随机减员和秘密 AC 恢复开局。 |
| `political_mode` | Rulebook §13.9 / Supplement §15.6 | `standard`、`rulebook_random_1_to_3`、`supplement_random_3` 三选一，两种简化方式保留原文差别。 |
| `no_in_fighting`、`no_special_actions` | Rulebook §13.9 | 分别关闭对应规则子系统。 |
| `white_tide` | Rulebook §13.9 | White Tide 的进入/退出和战斗修正。 |
| `home_region_rs_loss`、`enemy_home_region_rs_bonus` | Rulebook §§11.3–11.4、FAQ p.2 | 两条独立 RS 变体。 |
| `white_spends_rs_first`、`vinny_ip_limit` | Rulebook §11.52 | 改变 RS 分配顺序及派系/PIT 的 IP 限制。 |
| `strict_in_fighting` | Rulebook §13.51 | 禁止自愿违反内斗限制。 |
| `makhno_goes_green` | Supplement §15、FAQ p.5 | 征服后保留 Makhno 并转 GREEN。 |

## 完整战役测试矩阵

1. **开局数据**：纸图初始控制、算子、牌库、RC/VP；Vassal 仅作交叉验证。区域、连接、卡/算子 ID、全部规则表逐项校验。
2. **PoG 同逻辑对照**：随机、洗牌、集合、撤销/揭示、action 生成、视图过滤等，以 PoG 源函数作 oracle，多 seed 同输入输出一致。
3. **纵向 16 回合**：固定 seed 依次运行 1–16 回合，覆盖 1918/1919/1920 入牌、1–9 回合政治、末两轮限制、阶段结算、终局；每回合断言控制、手牌、资源、FCM/PIT 与日志。
4. **横向全规则**：FAQ 每条修正正反例；每张 AC/PC/Leader 的先决条件、效果、弃置/移出；移动、战斗、补给、RS/SR/RC、派系、内斗、和平、撤离和各胜利路径。
5. **RTT 与选项**：双方和观察者、隐藏信息、刷新/断线、揭示后撤销清除、非法动作拒绝；每个选项单测及关键组合完整战役测试。
6. **不确定地图项**：二次提取仍无法判断的边和地形不自动启用；测试保证最近邻、多边形接壤和像素候选评分不会产生合法动作，并列明受影响规则。

## 当前证据与下一步

- [`data/vassal-saves/inventory.csv`](../data/vassal-saves/inventory.csv) 记录 14 份成功解码的存档、源文件 SHA-256、解码大小及命令段数；[`stack_summary.csv`](../data/vassal-saves/stack_summary.csv) 按面板统计 stack，[`global_properties.csv`](../data/vassal-saves/global_properties.csv) 保留轨道值。`Campaign Setup v4.vsav` 有 129 个 ToC 地图 stack，存有 RedVC=9、WhiteVC=10、RedRC=8、WhiteRC=7。逐算子匹配仍未完成，不把这些存档值当纸图权威。
- [地图评估](map/MAP_EXTRACTION_ASSESSMENT.md)中的 356 条是已看见直接印刷线并存图的连接。305/308 区域有边不等于全图邻接完整；3 个离版海区需按规则另建行动模型。
- [人工事项](HUMAN_REVIEW.md)按本次反馈改为执行中差异记录。下一份可编码交付是**规则来源矩阵、Vassal 算子/堆叠解析、完整战役初始状态数据**，随后移植 PoG 通用骨架与对照测试。
