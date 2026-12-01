# Worker 整局联调发现（2026-11-10）

目标是通过相邻 server-worker 的正常注册、建局、加入、开局和 WebSocket 动作运行 16 回合 Campaign，每步与原规则的 JSON 持久化状态及三角色 view 比较。不是重生成既有黄金轨迹；原用户工作树保持，运行证据位于 server-worker/artifacts。

## 攻击中立大国后的控制权

真实 Worker 种子 24791020005 在第 6 回合 WHITE 由 zone-038 攻击 zone-058 后，幸存 Central Powers 部队的 camp 为 null。campaign-actions 将其设为退却行动方，产生 active=null、result=null。原 Node 规则按相同行动重放同样复现，因此不是 Worker 专有差异。

依据为设计师 FAQ §15.26，见 [FAQ 原文](rules/source-text/errata-faq.md)：允许攻击未受控大国所占空间，但攻击会立即把该派系的控制权交给敌方。补充规则 §15.54 的 Czech Legion 中立条款再次明确同一机制，见 [补充规则](rules/source-text/supplement.md)。不存在需要用 Vassal 或旧程序替代的裁决。

影响模块为 lib/campaign-actions.js：在战斗掷骰和退却前，把被攻击的中立大国政治标记及该派系全部部队交给攻击方的对手。使用规范化的派系名衔接纸图 CENTRAL_POWERS 与政治表 Central Powers；不改变已属于 RED/WHITE/GREEN 的部队或非大国派系，不改变空间控制标记。

新增 test/neutral-major-power-attack.test.cjs，先失败后通过。两个定点场景分别验证 WHITE 攻击中立 Central Powers、RED 攻击中立 Czech Legion，通过 setup→view→action 的 OPS/激活/攻击/退却路径确认：控制权交给对手、远方同派系部队也改归属、退却由合法玩家选择，退却后回到攻击方且未错误终局。

尚未由这些定点测试证明：完整所有大国派系与别名、首次控制的回合限制、政治阶段其他控制转换、混合堆叠及所有战斗结果。整局、多种子和原黄金轨迹的验证结果以 server-worker/docs/progress.md 的实际记录为准。

后续种子 3168506039 揭示另一条同根路径：政治表已把 Central Powers 交给 RED，但纸图部队 camp 仍为空。军事 sideOf 在部队未显式写 side/camp 时，回退到政治表的 RED/WHITE 控制；防止这些部队在激活、敌我判断和退却时仍被当成无主。第三个先失败后通过的定点测试覆盖这一路径。显式 side/camp 的其他控制转换仍未在本次全面改写。

## 黄金轨迹审核

旧工作树黄金轨迹已先备份至相邻 `server-worker/artifacts/campaign-14327-before-major-power-fix.json`。新候选先生成到 artifacts，核对首个差异是索引 368（第 8 回合 RED 从 zone-036 攻击 zone-056 的中立 German c1）。此前所有动作、种子和状态哈希相同；该动作的战斗骰值不变，新增 FAQ 要求的 WHITE 获得 Central Powers 控制，影响后续状态与策略选择。

审核依据成立后更新 data/playtest-traces/campaign-14327.json。新轨迹 1233 动作、19 类动词、16 回合，WHITE 胜；原轨迹为 1183 动作。不是为了隐藏未知哈希差异而修改断言，原 hash 回放断言保留。完整模组测试结果记录在 server-worker/artifacts/toc-module-tests.log。
