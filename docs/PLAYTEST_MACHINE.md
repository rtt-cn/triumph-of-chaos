# ToC 完整战役游玩测试机

运行 `npm run test:playthrough`，生成 `data/playtest-traces/campaign-14327.json`。运行 `node tools/playtest-machine.cjs --replay=data/playtest-traces/campaign-14327.json` 可逐动作验证已保存日志。`npm test` 包括测试机自测及这份固定整局日志的回放测试。

测试机从 `rules.view(game, active).actions` 选择动作，仅提交服务器实际公布的参数。策略先选从未执行过的动作**类型**，再选从未执行过的具体动作，最后以卡牌 CV、敌控区域／VC、攻击双方强度和可修复部队等信息评分。它是覆盖探索器，不代表最优博弈策略。

日志含初始完整状态、每一步的回合／阶段／行动方、动作及参数、策略分数与新颖性、前后 SHA-256 状态哈希、前后随机数种子、追加的游戏日志、最终摘要及最终日志。重放从相同种子和选项重新建局，验证每个动作仍合法，逐步核对所有状态哈希。任一规则改变导致固定轨迹不一致时，黄金日志测试会失败；应先审核差异，再重生成。

固定种子 14327 的整局测试覆盖 16 回合、两个玩家与政治和军事行动。当前图面中尚未核准的补给源、地形、区域和 RC/VC 属性仍以 `unknown` 保留，不会由测试机猜测。覆盖率和剩余规则边界见 `docs/CAMPAIGN_IMPLEMENTATION_REVIEW.md`。
