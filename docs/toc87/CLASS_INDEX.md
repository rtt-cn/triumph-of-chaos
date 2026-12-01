# toc87 逐类职责索引

对 `E:/work/boardgame/toc87/` 的 318 个 Java class 逐一静态反编译并标注。类名经过混淆；这里的‘旧版 AC/PC 编号’来自代码中的牌堆注册顺序，**不表示与 ToCv2.3 同编号牌效果相同**。低于高可信度的职责属于结构推断。未运行朋友的程序。

| 类 | 父类 | 功能族 | 作用 | 可信度 |
|---|---|---|---|---|
| [a](E:/work/boardgame/toc/analysis/toc87-decompiled/a.java:1) | `Button` | 界面 | 通用按钮与点击回调 | 高 |
| [a0](E:/work/boardgame/toc/analysis/toc87-decompiled/a0.java:1) | `-` | 战斗 | 战斗流程控制：奇袭、火力、损失、反击、撤退、推进 | 高 |
| [a1](E:/work/boardgame/toc/analysis/toc87-decompiled/a1.java:1) | `a0` | 战斗 | a0 的战斗结算与结果展示变体 | 中 |
| [a2](E:/work/boardgame/toc/analysis/toc87-decompiled/a2.java:1) | `a0` | 战斗 | a0 的特殊/同地战斗与撤退变体 | 中 |
| [a3](E:/work/boardgame/toc/analysis/toc87-decompiled/a3.java:1) | `-` | 状态 | 派系替补步数等数值轨道标记 | 高 |
| [a4](E:/work/boardgame/toc/analysis/toc87-decompiled/a4.java:1) | `-` | 行动牌 | 行动牌基类：牌值、年份、牌堆状态与事件接口 | 高 |
| [a5](E:/work/boardgame/toc/analysis/toc87-decompiled/a5.java:1) | `a4` | 行动牌 | 旧版RED AC #10《Blustering in the Baltics》的卡面数据与事件处理 | 高 |
| [a6](E:/work/boardgame/toc/analysis/toc87-decompiled/a6.java:1) | `a4` | 行动牌 | 旧版RED AC #11《RED Army Reorganizes》的卡面数据与事件处理 | 高 |
| [a7](E:/work/boardgame/toc/analysis/toc87-decompiled/a7.java:1) | `a4` | 行动牌 | 旧版RED AC #12《WHITE In-Fighting》的卡面数据与事件处理 | 高 |
| [a8](E:/work/boardgame/toc/analysis/toc87-decompiled/a8.java:1) | `a4` | 行动牌 | 旧版RED AC #13《Fear of Teutonic Expansion》的卡面数据与事件处理 | 高 |
| [a9](E:/work/boardgame/toc/analysis/toc87-decompiled/a9.java:1) | `a4` | 行动牌 | 旧版RED AC #14《Diplomatic Posturing with Republics》的卡面数据与事件处理 | 高 |
| [a_](E:/work/boardgame/toc/analysis/toc87-decompiled/a_.java:1) | `a4` | 行动牌 | 旧版RED AC #15《WHITE's One Russia Policy》的卡面数据与事件处理 | 高 |
| [aa](E:/work/boardgame/toc/analysis/toc87-decompiled/aa.java:1) | `-` | 联机 | Socket 连接与消息收发基类 | 高 |
| [ab](E:/work/boardgame/toc/analysis/toc87-decompiled/ab.java:1) | `aa` | 联机 | aa 的连接会话变体 | 中 |
| [ac](E:/work/boardgame/toc/analysis/toc87-decompiled/ac.java:1) | `-` | 界面 | 棋盘/侧栏视图基类 | 中 |
| [ad](E:/work/boardgame/toc/analysis/toc87-decompiled/ad.java:1) | `ac` | 局面 | 一方的棋盘状态、卡牌、部队与资源容器 | 高 |
| [ae](E:/work/boardgame/toc/analysis/toc87-decompiled/ae.java:1) | `ad` | 局面 | 中立/绿色势力状态 | 高 |
| [af](E:/work/boardgame/toc/analysis/toc87-decompiled/af.java:1) | `ad` | 局面 | 红方棋盘状态及行动牌初始化 | 高 |
| [ag](E:/work/boardgame/toc/analysis/toc87-decompiled/ag.java:1) | `ad` | 局面 | 白方棋盘状态及行动牌初始化 | 高 |
| [ah](E:/work/boardgame/toc/analysis/toc87-decompiled/ah.java:1) | `-` | 基础 | 布尔状态接口 | 高 |
| [ai](E:/work/boardgame/toc/analysis/toc87-decompiled/ai.java:1) | `-` | 地图 | 二维坐标及标签值对象 | 高 |
| [aj](E:/work/boardgame/toc/analysis/toc87-decompiled/aj.java:1) | `-` | 基础 | 字符串消息队列 | 高 |
| [ak](E:/work/boardgame/toc/analysis/toc87-decompiled/ak.java:1) | `-` | 基础 | 消息队列节点 | 高 |
| [al](E:/work/boardgame/toc/analysis/toc87-decompiled/al.java:1) | `-` | 联机 | 单条网络连接与流管理 | 高 |
| [am](E:/work/boardgame/toc/analysis/toc87-decompiled/am.java:1) | `-` | 地图 | 地图节点通用基类 | 高 |
| [an](E:/work/boardgame/toc/analysis/toc87-decompiled/an.java:1) | `am` | 地图 | 六角网格格点 | 高 |
| [ao](E:/work/boardgame/toc/analysis/toc87-decompiled/ao.java:1) | `am` | 地图 | 方格网格格点 | 高 |
| [ap](E:/work/boardgame/toc/analysis/toc87-decompiled/ap.java:1) | `am` | 地图 | 具体地图空间：编号、区域、标志、坐标与占领状态 | 高 |
| [aq](E:/work/boardgame/toc/analysis/toc87-decompiled/aq.java:1) | `ap` | 地图 | 特殊地图空间子型 | 中 |
| [ar](E:/work/boardgame/toc/analysis/toc87-decompiled/ar.java:1) | `ap` | 地图 | 临时空间节点，供同地处理或移动拆分 | 中 |
| [as](E:/work/boardgame/toc/analysis/toc87-decompiled/as.java:1) | `-` | 基础 | 三个布尔值与整数的状态值对象 | 高 |
| [at](E:/work/boardgame/toc/analysis/toc87-decompiled/at.java:1) | `-` | 界面 | 带颜色和样式的文本项 | 高 |
| [au](E:/work/boardgame/toc/analysis/toc87-decompiled/au.java:1) | `-` | 基础 | 分层操作状态栈 | 中 |
| [av](E:/work/boardgame/toc/analysis/toc87-decompiled/av.java:1) | `-` | 基础 | 操作状态栈中的布尔标志 | 高 |
| [aw](E:/work/boardgame/toc/analysis/toc87-decompiled/aw.java:1) | `-` | 基础 | 提供名称的接口 | 高 |
| [ax](E:/work/boardgame/toc/analysis/toc87-decompiled/ax.java:1) | `-` | 基础 | 带数量与可见性的集合接口 | 中 |
| [ay](E:/work/boardgame/toc/analysis/toc87-decompiled/ay.java:1) | `-` | 基础 | 字符串包装项 | 高 |
| [az](E:/work/boardgame/toc/analysis/toc87-decompiled/az.java:1) | `-` | 战斗 | 战后推进的选兵、路径和占领处理 | 高 |
| [b](E:/work/boardgame/toc/analysis/toc87-decompiled/b.java:1) | `a` | 界面 | 退出/取消按钮子型 | 高 |
| [b0](E:/work/boardgame/toc/analysis/toc87-decompiled/b0.java:1) | `a4` | 行动牌 | 旧版RED AC #51《Mutiny》的卡面数据与事件处理 | 高 |
| [b1](E:/work/boardgame/toc/analysis/toc87-decompiled/b1.java:1) | `b0` | 行动牌 | 旧版WHITE AC #51《Mutiny》的卡面数据与事件处理 | 高 |
| [b2](E:/work/boardgame/toc/analysis/toc87-decompiled/b2.java:1) | `a4` | 行动牌 | 旧版RED AC #52《Germ Warfare: Typhoid》的卡面数据与事件处理 | 高 |
| [b3](E:/work/boardgame/toc/analysis/toc87-decompiled/b3.java:1) | `a4` | 行动牌 | 旧版RED AC #53《Bluff Card》的卡面数据与事件处理 | 高 |
| [b4](E:/work/boardgame/toc/analysis/toc87-decompiled/b4.java:1) | `a4` | 行动牌 | 旧版RED AC #54《Influence Card》的卡面数据与事件处理 | 高 |
| [b5](E:/work/boardgame/toc/analysis/toc87-decompiled/b5.java:1) | `a4` | 行动牌 | 旧版RED AC #06《Green Uprising》的卡面数据与事件处理 | 高 |
| [b6](E:/work/boardgame/toc/analysis/toc87-decompiled/b6.java:1) | `b5` | 行动牌 | 旧版WHITE AC #06《Green Uprising》的卡面数据与事件处理 | 高 |
| [b7](E:/work/boardgame/toc/analysis/toc87-decompiled/b7.java:1) | `a4` | 行动牌 | 旧版RED AC #07《Concentration》的卡面数据与事件处理 | 高 |
| [b8](E:/work/boardgame/toc/analysis/toc87-decompiled/b8.java:1) | `a4` | 行动牌 | 旧版RED AC #08《Cheka Treachery》的卡面数据与事件处理 | 高 |
| [b9](E:/work/boardgame/toc/analysis/toc87-decompiled/b9.java:1) | `a4` | 行动牌 | 旧版RED AC #09《Faction Passivity》的卡面数据与事件处理 | 高 |
| [b_](E:/work/boardgame/toc/analysis/toc87-decompiled/b_.java:1) | `a4` | 行动牌 | 带增援/单位部署流程的行动牌共用基类 | 高 |
| [ba](E:/work/boardgame/toc/analysis/toc87-decompiled/ba.java:1) | `a4` | 行动牌 | 旧版RED AC #26《Lord Curzon & Mr. Lansing》的卡面数据与事件处理 | 高 |
| [bb](E:/work/boardgame/toc/analysis/toc87-decompiled/bb.java:1) | `a4` | 行动牌 | 旧版RED AC #29《Partisans》的卡面数据与事件处理 | 高 |
| [bc](E:/work/boardgame/toc/analysis/toc87-decompiled/bc.java:1) | `bb` | 行动牌 | 旧版WHITE AC #29《Partisans》的卡面数据与事件处理 | 高 |
| [bd](E:/work/boardgame/toc/analysis/toc87-decompiled/bd.java:1) | `a4` | 行动牌 | 旧版RED AC #30《Faction REPs-4》的卡面数据与事件处理 | 高 |
| [be](E:/work/boardgame/toc/analysis/toc87-decompiled/be.java:1) | `a4` | 行动牌 | 旧版RED AC #31《Concentration》的卡面数据与事件处理 | 高 |
| [bf](E:/work/boardgame/toc/analysis/toc87-decompiled/bf.java:1) | `a4` | 行动牌 | 旧版RED AC #32《Offensive》的卡面数据与事件处理 | 高 |
| [bg](E:/work/boardgame/toc/analysis/toc87-decompiled/bg.java:1) | `a4` | 行动牌 | 旧版RED AC #33《Grand Offensive》的卡面数据与事件处理 | 高 |
| [bh](E:/work/boardgame/toc/analysis/toc87-decompiled/bh.java:1) | `a4` | 行动牌 | 旧版RED AC #34《A Slip of the Tongue》的卡面数据与事件处理 | 高 |
| [bi](E:/work/boardgame/toc/analysis/toc87-decompiled/bi.java:1) | `bh` | 行动牌 | 旧版WHITE AC #34《A Slip of the Tongue》的卡面数据与事件处理 | 高 |
| [bj](E:/work/boardgame/toc/analysis/toc87-decompiled/bj.java:1) | `a4` | 行动牌 | 旧版RED AC #35《Intelligence Coup》的卡面数据与事件处理 | 高 |
| [bk](E:/work/boardgame/toc/analysis/toc87-decompiled/bk.java:1) | `a4` | 行动牌 | 旧版RED AC #37《Ukraine's Violation》的卡面数据与事件处理 | 高 |
| [bl](E:/work/boardgame/toc/analysis/toc87-decompiled/bl.java:1) | `a4` | 行动牌 | 旧版RED AC #38《Surprise Attack》的卡面数据与事件处理 | 高 |
| [bm](E:/work/boardgame/toc/analysis/toc87-decompiled/bm.java:1) | `a4` | 行动牌 | 旧版RED AC #39《End of In-Fighting?》的卡面数据与事件处理 | 高 |
| [bn](E:/work/boardgame/toc/analysis/toc87-decompiled/bn.java:1) | `a4` | 行动牌 | 旧版RED AC #04《Switch Sides》的卡面数据与事件处理 | 高 |
| [bo](E:/work/boardgame/toc/analysis/toc87-decompiled/bo.java:1) | `bn` | 行动牌 | 旧版WHITE AC #04《Switch Sides》的卡面数据与事件处理 | 高 |
| [bp](E:/work/boardgame/toc/analysis/toc87-decompiled/bp.java:1) | `a4` | 行动牌 | 旧版RED AC #40《Faction Inaction》的卡面数据与事件处理 | 高 |
| [bq](E:/work/boardgame/toc/analysis/toc87-decompiled/bq.java:1) | `a4` | 行动牌 | 旧版RED AC #41《Caseyovich's Second Chance》的卡面数据与事件处理 | 高 |
| [br](E:/work/boardgame/toc/analysis/toc87-decompiled/br.java:1) | `a4` | 行动牌 | 旧版RED AC #42《Diplomatic Posturing in Southeast》的卡面数据与事件处理 | 高 |
| [bs](E:/work/boardgame/toc/analysis/toc87-decompiled/bs.java:1) | `a4` | 行动牌 | 旧版RED AC #43《Russian Nationalism》的卡面数据与事件处理 | 高 |
| [bt](E:/work/boardgame/toc/analysis/toc87-decompiled/bt.java:1) | `a4` | 行动牌 | 旧版RED AC #44《Influence in Poland》的卡面数据与事件处理 | 高 |
| [bu](E:/work/boardgame/toc/analysis/toc87-decompiled/bu.java:1) | `a4` | 行动牌 | 旧版RED AC #45《Infiltration》的卡面数据与事件处理 | 高 |
| [bv](E:/work/boardgame/toc/analysis/toc87-decompiled/bv.java:1) | `a4` | 行动牌 | 旧版RED AC #46《Peace with Poland》的卡面数据与事件处理 | 高 |
| [bw](E:/work/boardgame/toc/analysis/toc87-decompiled/bw.java:1) | `a4` | 行动牌 | 旧版RED AC #48《RED Mech》的卡面数据与事件处理 | 高 |
| [bx](E:/work/boardgame/toc/analysis/toc87-decompiled/bx.java:1) | `a4` | 行动牌 | 旧版RED AC #49《Concentration》的卡面数据与事件处理 | 高 |
| [by](E:/work/boardgame/toc/analysis/toc87-decompiled/by.java:1) | `a4` | 行动牌 | 旧版RED AC #05《Faction REPs-2》的卡面数据与事件处理 | 高 |
| [bz](E:/work/boardgame/toc/analysis/toc87-decompiled/bz.java:1) | `a4` | 行动牌 | 旧版RED AC #50《Round up Some Rabble》的卡面数据与事件处理 | 高 |
| [c](E:/work/boardgame/toc/analysis/toc87-decompiled/c.java:1) | `a` | 界面 | 关闭对话框按钮子型 | 高 |
| [c0](E:/work/boardgame/toc/analysis/toc87-decompiled/c0.java:1) | `b_` | 行动牌 | 旧版WHITE AC #24《'...vanguard of Nazism...'》的卡面数据与事件处理 | 高 |
| [c1](E:/work/boardgame/toc/analysis/toc87-decompiled/c1.java:1) | `b_` | 行动牌 | 旧版WHITE AC #25《Hero of the Caucasus Moves North》的卡面数据与事件处理 | 高 |
| [c2](E:/work/boardgame/toc/analysis/toc87-decompiled/c2.java:1) | `b_` | 行动牌 | 旧版WHITE AC #26《Northern Lights》的卡面数据与事件处理 | 高 |
| [c3](E:/work/boardgame/toc/analysis/toc87-decompiled/c3.java:1) | `b_` | 行动牌 | 旧版WHITE AC #27《Mr. Churchill's War》的卡面数据与事件处理 | 高 |
| [c4](E:/work/boardgame/toc/analysis/toc87-decompiled/c4.java:1) | `b_` | 行动牌 | 旧版WHITE AC #28《Faction Reinforcements》的卡面数据与事件处理 | 高 |
| [c5](E:/work/boardgame/toc/analysis/toc87-decompiled/c5.java:1) | `b_` | 行动牌 | 旧版WHITE AC #03《Don Caucasus or Influence Ukraine》的卡面数据与事件处理 | 高 |
| [c6](E:/work/boardgame/toc/analysis/toc87-decompiled/c6.java:1) | `b_` | 行动牌 | 旧版WHITE AC #37《Recruits in Siberia》的卡面数据与事件处理 | 高 |
| [c7](E:/work/boardgame/toc/analysis/toc87-decompiled/c7.java:1) | `b_` | 行动牌 | 旧版WHITE AC #47《Buntarstvo-2》的卡面数据与事件处理 | 高 |
| [c8](E:/work/boardgame/toc/analysis/toc87-decompiled/c8.java:1) | `b_` | 行动牌 | 旧版WHITE AC #52《Haller's Army Arrives》的卡面数据与事件处理 | 高 |
| [c9](E:/work/boardgame/toc/analysis/toc87-decompiled/c9.java:1) | `b_` | 行动牌 | 旧版WHITE AC #09《Czech Legion Commits》的卡面数据与事件处理 | 高 |
| [c_](E:/work/boardgame/toc/analysis/toc87-decompiled/c_.java:1) | `a4` | 行动牌 | 旧版WHITE AC #10《RED In-Fighting》的卡面数据与事件处理 | 高 |
| [ca](E:/work/boardgame/toc/analysis/toc87-decompiled/ca.java:1) | `b_` | 行动牌 | 旧版RED AC #01《Recruits or Influence Ukraine》的卡面数据与事件处理 | 高 |
| [cb](E:/work/boardgame/toc/analysis/toc87-decompiled/cb.java:1) | `b_` | 行动牌 | 旧版RED AC #16《Tartar Blitzkrieg-1》的卡面数据与事件处理 | 高 |
| [cc](E:/work/boardgame/toc/analysis/toc87-decompiled/cc.java:1) | `b_` | 行动牌 | 旧版RED AC #17《Tartar Blitzkrieg-2》的卡面数据与事件处理 | 高 |
| [cd](E:/work/boardgame/toc/analysis/toc87-decompiled/cd.java:1) | `b_` | 行动牌 | 旧版RED AC #18《Horse, Guns and Shock》的卡面数据与事件处理 | 高 |
| [ce](E:/work/boardgame/toc/analysis/toc87-decompiled/ce.java:1) | `b_` | 行动牌 | 旧版RED AC #19《Turkistan Recruitment》的卡面数据与事件处理 | 高 |
| [cf](E:/work/boardgame/toc/analysis/toc87-decompiled/cf.java:1) | `b_` | 行动牌 | 旧版RED AC #02《To the Barricades-1》的卡面数据与事件处理 | 高 |
| [cg](E:/work/boardgame/toc/analysis/toc87-decompiled/cg.java:1) | `b_` | 行动牌 | 旧版RED AC #20《The Baltic Front》的卡面数据与事件处理 | 高 |
| [ch](E:/work/boardgame/toc/analysis/toc87-decompiled/ch.java:1) | `b_` | 行动牌 | 旧版RED AC #21《A Change in Doctrine》的卡面数据与事件处理 | 高 |
| [ci](E:/work/boardgame/toc/analysis/toc87-decompiled/ci.java:1) | `b_` | 行动牌 | 旧版RED AC #22《Terror of the Cheka》的卡面数据与事件处理 | 高 |
| [cj](E:/work/boardgame/toc/analysis/toc87-decompiled/cj.java:1) | `b_` | 行动牌 | 旧版RED AC #23《RED Insurrection》的卡面数据与事件处理 | 高 |
| [ck](E:/work/boardgame/toc/analysis/toc87-decompiled/ck.java:1) | `b_` | 行动牌 | 旧版RED AC #24《Sovietization of Ukraine-1》的卡面数据与事件处理 | 高 |
| [cl](E:/work/boardgame/toc/analysis/toc87-decompiled/cl.java:1) | `b_` | 行动牌 | 旧版RED AC #25《Sovietization of Ukraine-2》的卡面数据与事件处理 | 高 |
| [cm](E:/work/boardgame/toc/analysis/toc87-decompiled/cm.java:1) | `b_` | 行动牌 | 旧版RED AC #27《Last Defense of the Revolution》的卡面数据与事件处理 | 高 |
| [cn](E:/work/boardgame/toc/analysis/toc87-decompiled/cn.java:1) | `b_` | 行动牌 | 旧版RED AC #28《Faction Reinforcements》的卡面数据与事件处理 | 高 |
| [co](E:/work/boardgame/toc/analysis/toc87-decompiled/co.java:1) | `b_` | 行动牌 | 旧版RED AC #03《To the Barricades-2》的卡面数据与事件处理 | 高 |
| [cp](E:/work/boardgame/toc/analysis/toc87-decompiled/cp.java:1) | `b_` | 行动牌 | 旧版RED AC #36《Subjugation Armies》的卡面数据与事件处理 | 高 |
| [cq](E:/work/boardgame/toc/analysis/toc87-decompiled/cq.java:1) | `b_` | 行动牌 | 旧版RED AC #47《Special Tools for the Revolution》的卡面数据与事件处理 | 高 |
| [cr](E:/work/boardgame/toc/analysis/toc87-decompiled/cr.java:1) | `b_` | 行动牌 | 旧版WHITE AC #01《Kolchak's Coup》的卡面数据与事件处理 | 高 |
| [cs](E:/work/boardgame/toc/analysis/toc87-decompiled/cs.java:1) | `b_` | 行动牌 | 旧版WHITE AC #16《Dutov Arrives》的卡面数据与事件处理 | 高 |
| [ct](E:/work/boardgame/toc/analysis/toc87-decompiled/ct.java:1) | `b_` | 行动牌 | 旧版WHITE AC #18《Cossacks from Orenburg-1》的卡面数据与事件处理 | 高 |
| [cu](E:/work/boardgame/toc/analysis/toc87-decompiled/cu.java:1) | `b_` | 行动牌 | 旧版WHITE AC #19《Cossacks from Orenburg-2》的卡面数据与事件处理 | 高 |
| [cv](E:/work/boardgame/toc/analysis/toc87-decompiled/cv.java:1) | `b_` | 行动牌 | 旧版WHITE AC #02《Poles, Finns or Cossacks》的卡面数据与事件处理 | 高 |
| [cw](E:/work/boardgame/toc/analysis/toc87-decompiled/cw.java:1) | `b_` | 行动牌 | 旧版WHITE AC #20《Of What Might Have Been》的卡面数据与事件处理 | 高 |
| [cx](E:/work/boardgame/toc/analysis/toc87-decompiled/cx.java:1) | `b_` | 行动牌 | 旧版WHITE AC #21《Diplomatic Initiative: East or West》的卡面数据与事件处理 | 高 |
| [cy](E:/work/boardgame/toc/analysis/toc87-decompiled/cy.java:1) | `b_` | 行动牌 | 旧版WHITE AC #22《Wolves on the Loose》的卡面数据与事件处理 | 高 |
| [cz](E:/work/boardgame/toc/analysis/toc87-decompiled/cz.java:1) | `b_` | 行动牌 | 旧版WHITE AC #23《Buntarstvo-1》的卡面数据与事件处理 | 高 |
| [d](E:/work/boardgame/toc/analysis/toc87-decompiled/d.java:1) | `Checkbox` | 界面 | 复选框控件 | 高 |
| [d0](E:/work/boardgame/toc/analysis/toc87-decompiled/d0.java:1) | `a4` | 行动牌 | 旧版WHITE AC #53《Bluff Card》的卡面数据与事件处理 | 高 |
| [d1](E:/work/boardgame/toc/analysis/toc87-decompiled/d1.java:1) | `a4` | 行动牌 | 旧版WHITE AC #54《Influence Card》的卡面数据与事件处理 | 高 |
| [d2](E:/work/boardgame/toc/analysis/toc87-decompiled/d2.java:1) | `a4` | 行动牌 | 旧版WHITE AC #07《Concentration》的卡面数据与事件处理 | 高 |
| [d3](E:/work/boardgame/toc/analysis/toc87-decompiled/d3.java:1) | `a4` | 行动牌 | 旧版WHITE AC #08《Infiltration》的卡面数据与事件处理 | 高 |
| [d4](E:/work/boardgame/toc/analysis/toc87-decompiled/d4.java:1) | `-` | 局面 | 地图空间控制权的临时覆盖与恢复 | 高 |
| [d5](E:/work/boardgame/toc/analysis/toc87-decompiled/d5.java:1) | `-` | 局面 | 有回合和阵营的状态事件记录 | 中 |
| [d6](E:/work/boardgame/toc/analysis/toc87-decompiled/d6.java:1) | `-` | 派系 | 内斗/后勤事件标记基类 | 高 |
| [d7](E:/work/boardgame/toc/analysis/toc87-decompiled/d7.java:1) | `d6` | 派系 | 旧版内斗事件《Accusation》的处理类 | 中 |
| [d8](E:/work/boardgame/toc/analysis/toc87-decompiled/d8.java:1) | `d6` | 派系 | 旧版内斗事件《Defeatism》的处理类 | 中 |
| [d9](E:/work/boardgame/toc/analysis/toc87-decompiled/d9.java:1) | `d6` | 派系 | 旧版内斗事件《Trotsky》的处理类 | 中 |
| [d_](E:/work/boardgame/toc/analysis/toc87-decompiled/d_.java:1) | `d6` | 派系 | 旧版内斗事件《Desertion》的处理类 | 中 |
| [da](E:/work/boardgame/toc/analysis/toc87-decompiled/da.java:1) | `a4` | 行动牌 | 旧版WHITE AC #11《Support for Yudenich》的卡面数据与事件处理 | 高 |
| [db](E:/work/boardgame/toc/analysis/toc87-decompiled/db.java:1) | `a4` | 行动牌 | 旧版WHITE AC #12《Appeal for Foreign Intervention》的卡面数据与事件处理 | 高 |
| [dc](E:/work/boardgame/toc/analysis/toc87-decompiled/dc.java:1) | `a4` | 行动牌 | 旧版WHITE AC #13《Support for von der Goltz》的卡面数据与事件处理 | 高 |
| [dd](E:/work/boardgame/toc/analysis/toc87-decompiled/dd.java:1) | `a4` | 行动牌 | 旧版WHITE AC #14《Diplomatic Posturing with Republics》的卡面数据与事件处理 | 高 |
| [de](E:/work/boardgame/toc/analysis/toc87-decompiled/de.java:1) | `a4` | 行动牌 | 旧版WHITE AC #15《Russian Political Council》的卡面数据与事件处理 | 高 |
| [df](E:/work/boardgame/toc/analysis/toc87-decompiled/df.java:1) | `a4` | 行动牌 | 旧版WHITE AC #17《Sleeves from Their Vests》的卡面数据与事件处理 | 高 |
| [dg](E:/work/boardgame/toc/analysis/toc87-decompiled/dg.java:1) | `a4` | 行动牌 | 旧版WHITE AC #30《Faction REPs-3》的卡面数据与事件处理 | 高 |
| [dh](E:/work/boardgame/toc/analysis/toc87-decompiled/dh.java:1) | `a4` | 行动牌 | 旧版WHITE AC #31《Concentration》的卡面数据与事件处理 | 高 |
| [di](E:/work/boardgame/toc/analysis/toc87-decompiled/di.java:1) | `a4` | 行动牌 | 旧版WHITE AC #32《Offensive》的卡面数据与事件处理 | 高 |
| [dj](E:/work/boardgame/toc/analysis/toc87-decompiled/dj.java:1) | `a4` | 行动牌 | 旧版WHITE AC #33《Grand Offensive》的卡面数据与事件处理 | 高 |
| [dk](E:/work/boardgame/toc/analysis/toc87-decompiled/dk.java:1) | `a4` | 行动牌 | 旧版WHITE AC #35《Intelligence Coup》的卡面数据与事件处理 | 高 |
| [dl](E:/work/boardgame/toc/analysis/toc87-decompiled/dl.java:1) | `a4` | 行动牌 | 旧版WHITE AC #36《Preparations for Haller's Army》的卡面数据与事件处理 | 高 |
| [dm](E:/work/boardgame/toc/analysis/toc87-decompiled/dm.java:1) | `a4` | 行动牌 | 旧版WHITE AC #38《Surprise Attack》的卡面数据与事件处理 | 高 |
| [dn](E:/work/boardgame/toc/analysis/toc87-decompiled/dn.java:1) | `a4` | 行动牌 | 旧版WHITE AC #39《Makhno's Treachery》的卡面数据与事件处理 | 高 |
| [dp](E:/work/boardgame/toc/analysis/toc87-decompiled/dp.java:1) | `a4` | 行动牌 | 旧版WHITE AC #40《A Lack of Men》的卡面数据与事件处理 | 高 |
| [dq](E:/work/boardgame/toc/analysis/toc87-decompiled/dq.java:1) | `a4` | 行动牌 | 旧版WHITE AC #41《End of In-Fighting?》的卡面数据与事件处理 | 高 |
| [dr](E:/work/boardgame/toc/analysis/toc87-decompiled/dr.java:1) | `a4` | 行动牌 | 旧版WHITE AC #42《Diplomatic Posturing in Southeast》的卡面数据与事件处理 | 高 |
| [ds](E:/work/boardgame/toc/analysis/toc87-decompiled/ds.java:1) | `a4` | 行动牌 | 旧版WHITE AC #43《WHITE - Finnish Cooperation》的卡面数据与事件处理 | 高 |
| [dt](E:/work/boardgame/toc/analysis/toc87-decompiled/dt.java:1) | `a4` | 行动牌 | 旧版WHITE AC #44《WHITE Eagle Fights-1》的卡面数据与事件处理 | 高 |
| [du](E:/work/boardgame/toc/analysis/toc87-decompiled/du.java:1) | `a4` | 行动牌 | 旧版WHITE AC #45《Surprise Attack》的卡面数据与事件处理 | 高 |
| [dv](E:/work/boardgame/toc/analysis/toc87-decompiled/dv.java:1) | `a4` | 行动牌 | 旧版WHITE AC #46《WHITE Eagle Fights-2》的卡面数据与事件处理 | 高 |
| [dw](E:/work/boardgame/toc/analysis/toc87-decompiled/dw.java:1) | `a4` | 行动牌 | 旧版WHITE AC #48《Tachanka》的卡面数据与事件处理 | 高 |
| [dx](E:/work/boardgame/toc/analysis/toc87-decompiled/dx.java:1) | `a4` | 行动牌 | 旧版WHITE AC #49《Concentration》的卡面数据与事件处理 | 高 |
| [dy](E:/work/boardgame/toc/analysis/toc87-decompiled/dy.java:1) | `a4` | 行动牌 | 旧版WHITE AC #05《Faction REPs-2》的卡面数据与事件处理 | 高 |
| [dz](E:/work/boardgame/toc/analysis/toc87-decompiled/dz.java:1) | `a4` | 行动牌 | 旧版WHITE AC #50《Round up Some Rabble》的卡面数据与事件处理 | 高 |
| [e](E:/work/boardgame/toc/analysis/toc87-decompiled/e.java:1) | `Dialog` | 界面 | 通用选择对话框 | 高 |
| [e0](E:/work/boardgame/toc/analysis/toc87-decompiled/e0.java:1) | `ew` | 政治牌 | 旧版 PC #12《Malczewski's Secret Discussions》的 IP/特殊效果定义 | 高 |
| [e1](E:/work/boardgame/toc/analysis/toc87-decompiled/e1.java:1) | `ew` | 政治牌 | 旧版 PC #13《RED's Attention to Borderlands》的 IP/特殊效果定义 | 高 |
| [e2](E:/work/boardgame/toc/analysis/toc87-decompiled/e2.java:1) | `ew` | 政治牌 | 旧版 PC #14《Congress of Far East Peoples》的 IP/特殊效果定义 | 高 |
| [e3](E:/work/boardgame/toc/analysis/toc87-decompiled/e3.java:1) | `ew` | 政治牌 | 旧版 PC #15《RED Support for Transcaucasia》的 IP/特殊效果定义 | 高 |
| [e4](E:/work/boardgame/toc/analysis/toc87-decompiled/e4.java:1) | `ew` | 政治牌 | 旧版 PC #16《RED Diplomatic Initiative in Southeast》的 IP/特殊效果定义 | 高 |
| [e5](E:/work/boardgame/toc/analysis/toc87-decompiled/e5.java:1) | `ew` | 政治牌 | 旧版 PC #17《Support for Ukraine People's Rupublic》的 IP/特殊效果定义 | 高 |
| [e6](E:/work/boardgame/toc/analysis/toc87-decompiled/e6.java:1) | `ew` | 政治牌 | 旧版 PC #18《RED-Blsck Negotiations》的 IP/特殊效果定义 | 高 |
| [e7](E:/work/boardgame/toc/analysis/toc87-decompiled/e7.java:1) | `ew` | 政治牌 | 旧版 PC #19《Cossack Independence》的 IP/特殊效果定义 | 高 |
| [e8](E:/work/boardgame/toc/analysis/toc87-decompiled/e8.java:1) | `ew` | 政治牌 | 旧版 PC #02《Party Congress》的 IP/特殊效果定义 | 高 |
| [e9](E:/work/boardgame/toc/analysis/toc87-decompiled/e9.java:1) | `ew` | 政治牌 | 旧版 PC #20《Red Terror in the Republics》的 IP/特殊效果定义 | 高 |
| [e_](E:/work/boardgame/toc/analysis/toc87-decompiled/e_.java:1) | `ew` | 政治牌 | 旧版 PC #21《Another Party Congress》的 IP/特殊效果定义 | 高 |
| [ea](E:/work/boardgame/toc/analysis/toc87-decompiled/ea.java:1) | `d6` | 派系 | 旧版内斗事件《Don Cossacks》的处理类 | 中 |
| [eb](E:/work/boardgame/toc/analysis/toc87-decompiled/eb.java:1) | `d6` | 派系 | 旧版内斗事件《Lenin》的处理类 | 中 |
| [ec](E:/work/boardgame/toc/analysis/toc87-decompiled/ec.java:1) | `d6` | 派系 | 旧版内斗事件《VC→FCM》的处理类 | 中 |
| [ed](E:/work/boardgame/toc/analysis/toc87-decompiled/ed.java:1) | `d6` | 派系 | 旧版内斗事件《Mutiny》的处理类 | 中 |
| [ee](E:/work/boardgame/toc/analysis/toc87-decompiled/ee.java:1) | `d6` | 派系 | 旧版内斗事件《No Effect》的处理类 | 中 |
| [ef](E:/work/boardgame/toc/analysis/toc87-decompiled/ef.java:1) | `d6` | 派系 | 旧版内斗事件《No VC→VP》的处理类 | 中 |
| [eg](E:/work/boardgame/toc/analysis/toc87-decompiled/eg.java:1) | `d6` | 派系 | 旧版内斗事件《One Russia》的处理类 | 中 |
| [eh](E:/work/boardgame/toc/analysis/toc87-decompiled/eh.java:1) | `d6` | 派系 | 旧版内斗事件《Other》的处理类 | 中 |
| [ei](E:/work/boardgame/toc/analysis/toc87-decompiled/ei.java:1) | `d6` | 派系 | 旧版内斗事件《Siberian》的处理类 | 中 |
| [ej](E:/work/boardgame/toc/analysis/toc87-decompiled/ej.java:1) | `d6` | 派系 | 旧版内斗事件《Siberian Cossacks》的处理类 | 中 |
| [ek](E:/work/boardgame/toc/analysis/toc87-decompiled/ek.java:1) | `d6` | 派系 | 旧版内斗事件《Stalin》的处理类 | 中 |
| [el](E:/work/boardgame/toc/analysis/toc87-decompiled/el.java:1) | `d6` | 派系 | 旧版内斗事件《Trotsky》的处理类 | 中 |
| [em](E:/work/boardgame/toc/analysis/toc87-decompiled/em.java:1) | `-` | 移动 | 选定部队的移动与控制权变化 | 高 |
| [en](E:/work/boardgame/toc/analysis/toc87-decompiled/en.java:1) | `-` | 移动 | 单段路径、道路掷骰与领袖撤离 | 高 |
| [eo](E:/work/boardgame/toc/analysis/toc87-decompiled/eo.java:1) | `-` | 移动 | 移动阶段的选兵、撤销和结束控制 | 高 |
| [ep](E:/work/boardgame/toc/analysis/toc87-decompiled/ep.java:1) | `-` | 政治 | 派系影响/FCM 数值标记 | 高 |
| [eq](E:/work/boardgame/toc/analysis/toc87-decompiled/eq.java:1) | `-` | 棋子 | 棋子通用基类：位置、阵营、状态和绘制 | 高 |
| [er](E:/work/boardgame/toc/analysis/toc87-decompiled/er.java:1) | `eq` | 棋子 | 领袖棋子及能力状态 | 高 |
| [es](E:/work/boardgame/toc/analysis/toc87-decompiled/es.java:1) | `eq` | 棋子 | 军队棋子通用基类与战斗数值 | 高 |
| [et](E:/work/boardgame/toc/analysis/toc87-decompiled/et.java:1) | `es` | 棋子 | 带下属单位集合的军级棋子 | 中 |
| [eu](E:/work/boardgame/toc/analysis/toc87-decompiled/eu.java:1) | `es` | 棋子 | 军团/小型部队棋子 | 中 |
| [ev](E:/work/boardgame/toc/analysis/toc87-decompiled/ev.java:1) | `eu` | 棋子 | 起义军的特化部队 | 高 |
| [ew](E:/work/boardgame/toc/analysis/toc87-decompiled/ew.java:1) | `-` | 政治牌 | 政治牌基类：IP、盒别、特殊牌和绘制 | 高 |
| [ex](E:/work/boardgame/toc/analysis/toc87-decompiled/ex.java:1) | `ew` | 政治牌 | 旧版 PC #01《Kill the Whole Lot》的 IP/特殊效果定义 | 高 |
| [ey](E:/work/boardgame/toc/analysis/toc87-decompiled/ey.java:1) | `ew` | 政治牌 | 旧版 PC #10《Aid to Baltic Bolsheviks》的 IP/特殊效果定义 | 高 |
| [ez](E:/work/boardgame/toc/analysis/toc87-decompiled/ez.java:1) | `ew` | 政治牌 | 旧版 PC #11《Finnish-Bolshevik Discussions》的 IP/特殊效果定义 | 高 |
| [f](E:/work/boardgame/toc/analysis/toc87-decompiled/f.java:1) | `e` | 界面 | 列表选择对话框 | 高 |
| [f0](E:/work/boardgame/toc/analysis/toc87-decompiled/f0.java:1) | `ew` | 政治牌 | 旧版 PC #46《War Fatigue》的 IP/特殊效果定义 | 高 |
| [f1](E:/work/boardgame/toc/analysis/toc87-decompiled/f1.java:1) | `ew` | 政治牌 | 旧版 PC #47《Allied Fear of German Expansion》的 IP/特殊效果定义 | 高 |
| [f2](E:/work/boardgame/toc/analysis/toc87-decompiled/f2.java:1) | `ew` | 政治牌 | 旧版 PC #48《Allies Have Second Thoughts》的 IP/特殊效果定义 | 高 |
| [f3](E:/work/boardgame/toc/analysis/toc87-decompiled/f3.java:1) | `ew` | 政治牌 | 旧版 PC #49《Ukranian National Rada of Galicia》的 IP/特殊效果定义 | 高 |
| [f4](E:/work/boardgame/toc/analysis/toc87-decompiled/f4.java:1) | `ew` | 政治牌 | 旧版 PC #05《Osvag》的 IP/特殊效果定义 | 高 |
| [f5](E:/work/boardgame/toc/analysis/toc87-decompiled/f5.java:1) | `ew` | 政治牌 | 旧版 PC #50《Ukranian Rada Declares Independence》的 IP/特殊效果定义 | 高 |
| [f6](E:/work/boardgame/toc/analysis/toc87-decompiled/f6.java:1) | `ew` | 政治牌 | 旧版 PC #51《Kyiv Arsenal Uprising》的 IP/特殊效果定义 | 高 |
| [f7](E:/work/boardgame/toc/analysis/toc87-decompiled/f7.java:1) | `ew` | 政治牌 | 旧版 PC #52《RED Ultimatum to Kyiv》的 IP/特殊效果定义 | 高 |
| [f8](E:/work/boardgame/toc/analysis/toc87-decompiled/f8.java:1) | `ew` | 政治牌 | 旧版 PC #53《Lenin Calls for Reign of Terror》的 IP/特殊效果定义 | 高 |
| [f9](E:/work/boardgame/toc/analysis/toc87-decompiled/f9.java:1) | `ew` | 政治牌 | 旧版 PC #54《Chelyabinsk Incident》的 IP/特殊效果定义 | 高 |
| [f_](E:/work/boardgame/toc/analysis/toc87-decompiled/f_.java:1) | `ew` | 政治牌 | 旧版 PC #55《Litbel Proclaimed》的 IP/特殊效果定义 | 高 |
| [fa](E:/work/boardgame/toc/analysis/toc87-decompiled/fa.java:1) | `ew` | 政治牌 | 旧版 PC #22《Land Reform》的 IP/特殊效果定义 | 高 |
| [fb](E:/work/boardgame/toc/analysis/toc87-decompiled/fb.java:1) | `ew` | 政治牌 | 旧版 PC #23《Ukranian People's Republic》的 IP/特殊效果定义 | 高 |
| [fc](E:/work/boardgame/toc/analysis/toc87-decompiled/fc.java:1) | `ew` | 政治牌 | 旧版 PC #24《Ukranian Galician Army-Denikei Agreement》的 IP/特殊效果定义 | 高 |
| [fd](E:/work/boardgame/toc/analysis/toc87-decompiled/fd.java:1) | `ew` | 政治牌 | 旧版 PC #25《Support for Finland's Mannerheim》的 IP/特殊效果定义 | 高 |
| [fe](E:/work/boardgame/toc/analysis/toc87-decompiled/fe.java:1) | `ew` | 政治牌 | 旧版 PC #26《WHITE's One Russia Policy》的 IP/特殊效果定义 | 高 |
| [ff](E:/work/boardgame/toc/analysis/toc87-decompiled/ff.java:1) | `ew` | 政治牌 | 旧版 PC #27《Denikin's Russian Nationalism》的 IP/特殊效果定义 | 高 |
| [fg](E:/work/boardgame/toc/analysis/toc87-decompiled/fg.java:1) | `ew` | 政治牌 | 旧版 PC #28《Volunteer Army Political Center》的 IP/特殊效果定义 | 高 |
| [fh](E:/work/boardgame/toc/analysis/toc87-decompiled/fh.java:1) | `ew` | 政治牌 | 旧版 PC #29《The Legend of the Ice March》的 IP/特殊效果定义 | 高 |
| [fi](E:/work/boardgame/toc/analysis/toc87-decompiled/fi.java:1) | `ew` | 政治牌 | 旧版 PC #03《Food Dictatorship Declared 》的 IP/特殊效果定义 | 高 |
| [fj](E:/work/boardgame/toc/analysis/toc87-decompiled/fj.java:1) | `ew` | 政治牌 | 旧版 PC #30《Petliura and Pilsudski》的 IP/特殊效果定义 | 高 |
| [fk](E:/work/boardgame/toc/analysis/toc87-decompiled/fk.java:1) | `ew` | 政治牌 | 旧版 PC #31《The Ghost of Kerensky》的 IP/特殊效果定义 | 高 |
| [fl](E:/work/boardgame/toc/analysis/toc87-decompiled/fl.java:1) | `ew` | 政治牌 | 旧版 PC #32《Gajda's Anti-Kolchak Efforts》的 IP/特殊效果定义 | 高 |
| [fm](E:/work/boardgame/toc/analysis/toc87-decompiled/fm.java:1) | `ew` | 政治牌 | 旧版 PC #33《Kolchak-Allied Unified Policy》的 IP/特殊效果定义 | 高 |
| [fn](E:/work/boardgame/toc/analysis/toc87-decompiled/fn.java:1) | `ew` | 政治牌 | 旧版 PC #34《Request for Additional Aid from Allies》的 IP/特殊效果定义 | 高 |
| [fo](E:/work/boardgame/toc/analysis/toc87-decompiled/fo.java:1) | `ew` | 政治牌 | 旧版 PC #35《British Caspian Oil Interests》的 IP/特殊效果定义 | 高 |
| [fp](E:/work/boardgame/toc/analysis/toc87-decompiled/fp.java:1) | `ew` | 政治牌 | 旧版 PC #36《Central Power Diplomatic Initiative》的 IP/特殊效果定义 | 高 |
| [fq](E:/work/boardgame/toc/analysis/toc87-decompiled/fq.java:1) | `ew` | 政治牌 | 旧版 PC #37《Request for German Assistance》的 IP/特殊效果定义 | 高 |
| [fr](E:/work/boardgame/toc/analysis/toc87-decompiled/fr.java:1) | `ew` | 政治牌 | 旧版 PC #38《Support for Latvia's Schiemann》的 IP/特殊效果定义 | 高 |
| [fs](E:/work/boardgame/toc/analysis/toc87-decompiled/fs.java:1) | `ew` | 政治牌 | 旧版 PC #39《Support for Baltischen Vertrauensrat》的 IP/特殊效果定义 | 高 |
| [ft](E:/work/boardgame/toc/analysis/toc87-decompiled/ft.java:1) | `ew` | 政治牌 | 旧版 PC #04《Extraordinary Tax》的 IP/特殊效果定义 | 高 |
| [fu](E:/work/boardgame/toc/analysis/toc87-decompiled/fu.java:1) | `ew` | 政治牌 | 旧版 PC #40《WHITE Support for Transcaucasia》的 IP/特殊效果定义 | 高 |
| [fv](E:/work/boardgame/toc/analysis/toc87-decompiled/fv.java:1) | `ew` | 政治牌 | 旧版 PC #41《WHITE Support for Astrakhan》的 IP/特殊效果定义 | 高 |
| [fw](E:/work/boardgame/toc/analysis/toc87-decompiled/fw.java:1) | `ew` | 政治牌 | 旧版 PC #42《Churchill》的 IP/特殊效果定义 | 高 |
| [fx](E:/work/boardgame/toc/analysis/toc87-decompiled/fx.java:1) | `ew` | 政治牌 | 旧版 PC #43《Murmansk Expedition Preparations》的 IP/特殊效果定义 | 高 |
| [fy](E:/work/boardgame/toc/analysis/toc87-decompiled/fy.java:1) | `ew` | 政治牌 | 旧版 PC #44《Potatoes and Guns》的 IP/特殊效果定义 | 高 |
| [fz](E:/work/boardgame/toc/analysis/toc87-decompiled/fz.java:1) | `ew` | 政治牌 | 旧版 PC #45《Polish Expansion》的 IP/特殊效果定义 | 高 |
| [g](E:/work/boardgame/toc/analysis/toc87-decompiled/g.java:1) | `e` | 界面 | 卡牌/项目下拉选择对话框 | 高 |
| [g0](E:/work/boardgame/toc/analysis/toc87-decompiled/g0.java:1) | `gr` | 派系 | Finland 派系控制与特殊限制 | 高 |
| [g1](E:/work/boardgame/toc/analysis/toc87-decompiled/g1.java:1) | `gr` | 派系 | Khiva 派系控制与特殊限制 | 高 |
| [g2](E:/work/boardgame/toc/analysis/toc87-decompiled/g2.java:1) | `gr` | 派系 | Latvia 派系控制与特殊限制 | 高 |
| [g3](E:/work/boardgame/toc/analysis/toc87-decompiled/g3.java:1) | `gr` | 派系 | Lithuania 派系控制与特殊限制 | 高 |
| [g4](E:/work/boardgame/toc/analysis/toc87-decompiled/g4.java:1) | `gr` | 派系 | Makhno 派系控制与特殊限制 | 高 |
| [g5](E:/work/boardgame/toc/analysis/toc87-decompiled/g5.java:1) | `gr` | 派系 | Poland 派系控制与特殊限制 | 高 |
| [g6](E:/work/boardgame/toc/analysis/toc87-decompiled/g6.java:1) | `gr` | 派系 | Transcaucasia 派系控制与特殊限制 | 高 |
| [g7](E:/work/boardgame/toc/analysis/toc87-decompiled/g7.java:1) | `gr` | 派系 | Turkistan 派系控制与特殊限制 | 高 |
| [g8](E:/work/boardgame/toc/analysis/toc87-decompiled/g8.java:1) | `gr` | 派系 | Ukraine 派系控制与特殊限制 | 高 |
| [g9](E:/work/boardgame/toc/analysis/toc87-decompiled/g9.java:1) | `gr` | 派系 | West Ukraine 派系控制与特殊限制 | 高 |
| [g_](E:/work/boardgame/toc/analysis/toc87-decompiled/g_.java:1) | `-` | 战斗 | 撤退路径与目的地记录 | 高 |
| [ga](E:/work/boardgame/toc/analysis/toc87-decompiled/ga.java:1) | `ew` | 政治牌 | 旧版 PC #56《Estonia Toilers' Commune》的 IP/特殊效果定义 | 高 |
| [gb](E:/work/boardgame/toc/analysis/toc87-decompiled/gb.java:1) | `ew` | 政治牌 | 旧版 PC #57《A Girl a Gun》的 IP/特殊效果定义 | 高 |
| [gc](E:/work/boardgame/toc/analysis/toc87-decompiled/gc.java:1) | `ew` | 政治牌 | 旧版 PC #58《Article 12》的 IP/特殊效果定义 | 高 |
| [gd](E:/work/boardgame/toc/analysis/toc87-decompiled/gd.java:1) | `ew` | 政治牌 | 旧版 PC #59《Versailles Recognizes WHITE Government》的 IP/特殊效果定义 | 高 |
| [ge](E:/work/boardgame/toc/analysis/toc87-decompiled/ge.java:1) | `ew` | 政治牌 | 旧版 PC #06《RED's Self Determination Policy》的 IP/特殊效果定义 | 高 |
| [gf](E:/work/boardgame/toc/analysis/toc87-decompiled/gf.java:1) | `ew` | 政治牌 | 旧版 PC #60《Clemenceau Urges Action》的 IP/特殊效果定义 | 高 |
| [gg](E:/work/boardgame/toc/analysis/toc87-decompiled/gg.java:1) | `ew` | 政治牌 | 旧版 PC #61《Lloyd George Expresses Reservations》的 IP/特殊效果定义 | 高 |
| [gh](E:/work/boardgame/toc/analysis/toc87-decompiled/gh.java:1) | `ew` | 政治牌 | 旧版 PC #62《Wilson's Mess of Pottage》的 IP/特殊效果定义 | 高 |
| [gi](E:/work/boardgame/toc/analysis/toc87-decompiled/gi.java:1) | `ew` | 政治牌 | 旧版 PC #63《Russian Roulette》的 IP/特殊效果定义 | 高 |
| [gj](E:/work/boardgame/toc/analysis/toc87-decompiled/gj.java:1) | `ew` | 政治牌 | 旧版 PC #64《A Nest of Spies》的 IP/特殊效果定义 | 高 |
| [gk](E:/work/boardgame/toc/analysis/toc87-decompiled/gk.java:1) | `ew` | 政治牌 | 旧版 PC #65《Independence Movement in the Republics》的 IP/特殊效果定义 | 高 |
| [gl](E:/work/boardgame/toc/analysis/toc87-decompiled/gl.java:1) | `ew` | 政治牌 | 旧版 PC #66《Anarchy in Russia》的 IP/特殊效果定义 | 高 |
| [gm](E:/work/boardgame/toc/analysis/toc87-decompiled/gm.java:1) | `ew` | 政治牌 | 旧版 PC #07《RED's Central Powers Initiative》的 IP/特殊效果定义 | 高 |
| [gn](E:/work/boardgame/toc/analysis/toc87-decompiled/gn.java:1) | `ew` | 政治牌 | 旧版 PC #08《German-Bolshevik Trade Agreement》的 IP/特殊效果定义 | 高 |
| [go](E:/work/boardgame/toc/analysis/toc87-decompiled/go.java:1) | `ew` | 政治牌 | 旧版 PC #09《Soviet Trade Offensive》的 IP/特殊效果定义 | 高 |
| [gp](E:/work/boardgame/toc/analysis/toc87-decompiled/gp.java:1) | `-` | 政治 | 政治牌对阵营、派系或轨道的效果目标 | 高 |
| [gq](E:/work/boardgame/toc/analysis/toc87-decompiled/gq.java:1) | `-` | 后勤 | 替补修复候选单位及花费状态 | 高 |
| [gr](E:/work/boardgame/toc/analysis/toc87-decompiled/gr.java:1) | `-` | 派系 | 派系控制标记 FCM、影响点和限制规则的通用模型 | 高 |
| [gs](E:/work/boardgame/toc/analysis/toc87-decompiled/gs.java:1) | `gr` | 派系 | 外国势力共用规则 派系控制与特殊限制 | 中 |
| [gt](E:/work/boardgame/toc/analysis/toc87-decompiled/gt.java:1) | `gs` | 派系 | Britain 派系控制与特殊限制 | 高 |
| [gu](E:/work/boardgame/toc/analysis/toc87-decompiled/gu.java:1) | `gs` | 派系 | Central Powers 派系控制与特殊限制 | 高 |
| [gv](E:/work/boardgame/toc/analysis/toc87-decompiled/gv.java:1) | `gs` | 派系 | Czech Legion 派系控制与特殊限制 | 高 |
| [gw](E:/work/boardgame/toc/analysis/toc87-decompiled/gw.java:1) | `gs` | 派系 | France 派系控制与特殊限制 | 高 |
| [gx](E:/work/boardgame/toc/analysis/toc87-decompiled/gx.java:1) | `gs` | 派系 | USA 派系控制与特殊限制 | 高 |
| [gy](E:/work/boardgame/toc/analysis/toc87-decompiled/gy.java:1) | `gr` | 派系 | Belarus 派系控制与特殊限制 | 高 |
| [gz](E:/work/boardgame/toc/analysis/toc87-decompiled/gz.java:1) | `gr` | 派系 | Estonia 派系控制与特殊限制 | 高 |
| [h](E:/work/boardgame/toc/analysis/toc87-decompiled/h.java:1) | `Frame` | 界面 | 桌面主窗体基类 | 高 |
| [h0](E:/work/boardgame/toc/analysis/toc87-decompiled/h0.java:1) | `hp` | 集合 | 地图空间的类型化列表 | 高 |
| [h1](E:/work/boardgame/toc/analysis/toc87-decompiled/h1.java:1) | `hp` | 集合 | 部队堆栈与战力/损失计算 | 高 |
| [h2](E:/work/boardgame/toc/analysis/toc87-decompiled/h2.java:1) | `h1` | 集合 | 已消灭单位盒 | 高 |
| [h3](E:/work/boardgame/toc/analysis/toc87-decompiled/h3.java:1) | `h1` | 集合 | 永久消灭单位盒 | 高 |
| [h4](E:/work/boardgame/toc/analysis/toc87-decompiled/h4.java:1) | `h1` | 集合 | 预备队盒与替换单位 | 高 |
| [h5](E:/work/boardgame/toc/analysis/toc87-decompiled/h5.java:1) | `h1` | 集合 | 回合轨上的单位集合 | 中 |
| [h6](E:/work/boardgame/toc/analysis/toc87-decompiled/h6.java:1) | `hp` | 集合 | 临时地图空间列表 | 高 |
| [ha](E:/work/boardgame/toc/analysis/toc87-decompiled/ha.java:1) | `-` | 移动 | 预备队进入地图的部署事务 | 中 |
| [hb](E:/work/boardgame/toc/analysis/toc87-decompiled/hb.java:1) | `Thread` | 联机 | 客户端网络线程 | 高 |
| [hc](E:/work/boardgame/toc/analysis/toc87-decompiled/hc.java:1) | `Thread` | 联机 | 接收网络数据的线程 | 高 |
| [hd](E:/work/boardgame/toc/analysis/toc87-decompiled/hd.java:1) | `Vector` | 界面 | 彩色文本日志的存储与绘制 | 高 |
| [he](E:/work/boardgame/toc/analysis/toc87-decompiled/he.java:1) | `Vector` | 集合 | Vector 形式的通用集合及选择方法 | 高 |
| [hf](E:/work/boardgame/toc/analysis/toc87-decompiled/hf.java:1) | `he` | 地图 | 地图边/连接的类型化列表 | 高 |
| [hg](E:/work/boardgame/toc/analysis/toc87-decompiled/hg.java:1) | `he` | 集合 | 可洗牌的卡组基类 | 高 |
| [hh](E:/work/boardgame/toc/analysis/toc87-decompiled/hh.java:1) | `hg` | 卡牌 | 行动牌卡组、弃牌与移除区 | 高 |
| [hi](E:/work/boardgame/toc/analysis/toc87-decompiled/hi.java:1) | `hg` | 政治 | 66 张政治牌目录与抽牌/显示容器 | 高 |
| [hj](E:/work/boardgame/toc/analysis/toc87-decompiled/hj.java:1) | `he` | 地图 | 地图节点目录和边索引 | 高 |
| [hk](E:/work/boardgame/toc/analysis/toc87-decompiled/hk.java:1) | `hj` | 地图 | 六角格网目录 | 高 |
| [hl](E:/work/boardgame/toc/analysis/toc87-decompiled/hl.java:1) | `hj` | 地图 | 方格网目录 | 高 |
| [hm](E:/work/boardgame/toc/analysis/toc87-decompiled/hm.java:1) | `hj` | 地图 | 静态地图区域、旗标、像素坐标及连线构造 | 高 |
| [hn](E:/work/boardgame/toc/analysis/toc87-decompiled/hn.java:1) | `he` | 集合 | 字符串列表 | 高 |
| [ho](E:/work/boardgame/toc/analysis/toc87-decompiled/ho.java:1) | `hn` | 界面 | 待显示消息的批量日志缓冲 | 高 |
| [hp](E:/work/boardgame/toc/analysis/toc87-decompiled/hp.java:1) | `he` | 集合 | ToC 对象的通用类型化集合 | 高 |
| [hq](E:/work/boardgame/toc/analysis/toc87-decompiled/hq.java:1) | `hp` | 战斗 | 战后推进事务列表 | 高 |
| [hr](E:/work/boardgame/toc/analysis/toc87-decompiled/hr.java:1) | `hp` | 卡牌 | 行动牌的手牌/牌堆/弃牌列表 | 高 |
| [hs](E:/work/boardgame/toc/analysis/toc87-decompiled/hs.java:1) | `hp` | 派系 | 内斗事件标记列表 | 高 |
| [ht](E:/work/boardgame/toc/analysis/toc87-decompiled/ht.java:1) | `hp` | 移动 | 移动路径步骤栈 | 高 |
| [hu](E:/work/boardgame/toc/analysis/toc87-decompiled/hu.java:1) | `hp` | 政治 | 派系影响点标记列表 | 高 |
| [hv](E:/work/boardgame/toc/analysis/toc87-decompiled/hv.java:1) | `hp` | 政治 | 政治牌效果目标列表 | 高 |
| [hw](E:/work/boardgame/toc/analysis/toc87-decompiled/hw.java:1) | `hp` | 后勤 | 可修复部队和替补能力统计 | 高 |
| [hx](E:/work/boardgame/toc/analysis/toc87-decompiled/hx.java:1) | `hp` | 派系 | 派系模型的目录和查询 | 高 |
| [hy](E:/work/boardgame/toc/analysis/toc87-decompiled/hy.java:1) | `hp` | 战斗 | 撤退路径段列表 | 高 |
| [hz](E:/work/boardgame/toc/analysis/toc87-decompiled/hz.java:1) | `hp` | 集合 | 部队状态/堆叠统计列表 | 中 |
| [i](E:/work/boardgame/toc/analysis/toc87-decompiled/i.java:1) | `h` | 界面 | ToC 主窗体与缩放/绘制 | 高 |
| [j](E:/work/boardgame/toc/analysis/toc87-decompiled/j.java:1) | `MenuItem` | 界面 | 菜单项控件 | 高 |
| [k](E:/work/boardgame/toc/analysis/toc87-decompiled/k.java:1) | `Panel` | 界面 | 地图和卡牌画布，读取 jpg 图像绘制 | 高 |
| [l](E:/work/boardgame/toc/analysis/toc87-decompiled/l.java:1) | `PopupMenu` | 界面 | 弹出菜单控件 | 高 |
| [m](E:/work/boardgame/toc/analysis/toc87-decompiled/m.java:1) | `TextField` | 界面 | 文本输入控件 | 高 |
| [n](E:/work/boardgame/toc/analysis/toc87-decompiled/n.java:1) | `File` | 存档 | 存档文件读写包装 | 高 |
| [o](E:/work/boardgame/toc/analysis/toc87-decompiled/o.java:1) | `-` | 基础 | 整数与文本组合值对象 | 高 |
| [p](E:/work/boardgame/toc/analysis/toc87-decompiled/p.java:1) | `-` | 界面 | 弹窗选择结果包装 | 高 |
| [q](E:/work/boardgame/toc/analysis/toc87-decompiled/q.java:1) | `-` | 卡牌 | 卡牌统一操作接口 | 高 |
| [r](E:/work/boardgame/toc/analysis/toc87-decompiled/r.java:1) | `-` | 基础 | 无参操作回调接口 | 高 |
| [s](E:/work/boardgame/toc/analysis/toc87-decompiled/s.java:1) | `-` | 地图 | 两端地图节点的一般连接边 | 高 |
| [t](E:/work/boardgame/toc/analysis/toc87-decompiled/t.java:1) | `s` | 地图 | 路线边：铁路、道路/特殊线及附加限制标志 | 高 |
| [toc](E:/work/boardgame/toc/analysis/toc87-decompiled/toc.java:1) | `-` | 启动 | main 入口，创建 y 并启动桌面游戏 | 高 |
| [u](E:/work/boardgame/toc/analysis/toc87-decompiled/u.java:1) | `-` | 基础 | 四个布尔值的选项值对象 | 高 |
| [v](E:/work/boardgame/toc/analysis/toc87-decompiled/v.java:1) | `-` | 基础 | 两个字符串的配对值对象 | 高 |
| [w](E:/work/boardgame/toc/analysis/toc87-decompiled/w.java:1) | `-` | 存档 | 存档文件扩展名筛选器 | 高 |
| [x](E:/work/boardgame/toc/analysis/toc87-decompiled/x.java:1) | `-` | 框架 | 桌面程序通用框架：界面、存档、联机和日志 | 高 |
| [y](E:/work/boardgame/toc/analysis/toc87-decompiled/y.java:1) | `x` | 局面 | ToC 战役主控制器：回合、阶段、政治、后勤、胜负 | 高 |
| [z](E:/work/boardgame/toc/analysis/toc87-decompiled/z.java:1) | `-` | 地图 | 矩形边界/屏幕区域几何值对象 | 高 |
