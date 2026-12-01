# ToC 地图图像提取与后续资源评估

日期：2026-10-21。底图为 Vassal 模组的 `ToCv2 Map Reduced v3.jpg`，原始尺寸 **6675 × 5175** 像素。这里的“确认连接”指在原图裁图中能看到两个端点之间连续的图例线型，且没有第三个区域作为中间站。它只证明地图印刷拓扑；通行条件、补给和战略调动仍须按规则另判。

## 本次交付

| 文件 | 内容与可信度 |
|---|---|
| [`csv/spaces.csv`](../../csv/spaces.csv) | 308 个稳定 `zone-###` ID；全部填入 Vassal 地名、印刷编号和标准化 `space / box / region` 类型。保留 Vassal 原名供追溯。 |
| [`csv/map_regions.csv`](../../csv/map_regions.csv) | 每个区域的坐标、类型、地形图像候选、总览块及区域截图路径。地形候选**不是**已核准的规则属性。 |
| [`data/map-review/zones/`](../../data/map-review/zones/) | 308 张 640 × 520 像素原图周边截图，标出当前区域及邻近 `zone-###`。 |
| [`data/map-review/tile_1_1.png`](../../data/map-review/tile_1_1.png) 等 16 张图块 | 覆盖整张底图，按 Vassal 区域中心标 ID；可沿线寻找漏边。 |
| [`csv/edges.csv`](../../csv/edges.csv) | **356 条经逐图复核的无向连接**：184 rail、102 road1、68 road2、2 special_arrow。每行均为 `confirmed_visual`，并指向单独的连接截图。 |
| [`data/map-review/confirmed/`](../../data/map-review/confirmed/) | 356 张连接方向校正后的原分辨率裁图。 |
| [`csv/map_unresolved_zones.csv`](../../csv/map_unresolved_zones.csv) | 3 个尚无确认入表连线的离版海区及其截图。这是**待查清单**，不能解释为规则上不能使用。 |
| [`data/map-review/route_review_audit.csv`](../../data/map-review/route_review_audit.csv) | 候选截图分组与逐项接受/排除记录。另保留铁路和道路像素候选表。 |

总计 308 个 Vassal 区域：272 `space`、34 `box`、2 `region`。已确认连接覆盖 305 个区域；暂未入表的 Baltic Sea、Caspian Sea、Black Sea 是离版海区，图上未见普通铁路/道路直连。图像分类器给 199 个区域提供了地形候选，109 个仍无可靠候选；即使有候选，也未写入正式 `spaces.csv.terrain`。地图较大的城市图案、山地与沼泽混色、沙漠与普通浅色圆点，都需要按图例复查。

## 图像判读方法

1. 从 `buildFile` 的 308 个 `Zone@path` 获取 ID、名称与多边形，统一到原图像素系。区域的 Vassal 命中多边形是点击区，**不是**路线或准确圆心。
2. 把原图切成 16 块，并以每个多边形中心生成 308 张周边截图。原始图例截于 [`data/legend_crop.png`](../../data/legend_crop.png)：黑色横枕线为铁路，连续浅色线为 Road 1，白色断续线为 Road 2；圆形填充对应 clear、forest、swamp、mountain、desert。
3. 用深色线密度和浅色线局部对比度产生候选。两种度量都只能提名候选：铁路枕木常使浅色度量升高；国界、城市插画及路线在第三个节点上穿过也会产生假直连。
4. 对候选线段做方向校正裁图，逐张确认两个端点、连贯线型和中间站。明显经过第三个区域、隔海无印刷线、图案造成的假边均排除。每条正式边生成一张独立截图，`review_status=confirmed_visual`。
5. 全部 308 个区域名称取自 Vassal 标签；地形以圆形配色自动提名，并将弱评分、城市图案及 clear/desert 难分样本留作人工审校。

例如，`zone-001` Petrograd 至 `zone-002` Gatchina 的铁路可看 [`连接裁图`](../../data/map-review/confirmed/zone-001_zone-002.jpg)；`zone-002` Gatchina 至 `zone-036` Yamburg 的 Road 1 可看 [`连接裁图`](../../data/map-review/confirmed/zone-002_zone-036.jpg)。线路候选评分本身不构成证据；正式 CSV 中有的才是已确认边。

## 尚未达到的完整性

**当前连接索引是已确认边集合，尚未证明为全图完整邻接表。** 305/308 个区域有至少一条已确认边，这个覆盖率不能证明它们的第二、第三条邻边也已录入。需要逐块比对 16 张图块上的**每个印刷线端点**与 `edges.csv`，尤其检查城市插画压住的端点、短弯道、边缘框区和跨图块道路。不能用最近距离或相邻多边形自动补边。3 个离版海区需按海域/规则语义另建连接模型，见 [`map_unresolved_zones.csv`](../../csv/map_unresolved_zones.csv)。

**实施裁决（2026-10-21）：纸质地图为准。** 对每个不确定的线端、地形或符号，从原图独立改变裁图范围/方向/采样点再提取一次，同时检查较大的区域截图。第二次仍无法确认时，保留候选与两次证据但不写入正式 `edges.csv` 或 `spaces.csv` 的规则属性；后续规则测试须报告受影响的行动。Vassal 命中区、距离和像素评分都不能替代印刷图例。

本次尚未把河流穿越、`1` 回合移动标记、有限红军穿越、控制点限制线、港口/海路、国界规则和补给/SR 权限转成边属性。部分连线裁图直接包含这些符号，但空的 `movement_conditions` 与 `sr_allowed` 字段表示**未转录**，不能当作“无限制”或“不可 SR”。Petrograd–Kronstadt、Sea of Japan–Vladivostok 的箭头列为独立 `special_arrow`，其 `movement_conditions` 只提示 Rule 13.42，具体适用性待按规则复核。

地图编号的需核事项：`136` 同时用于 Kajaani 与 E. Prussia；`727` 和 `735` 在 Vassal 中重复；Uryupinsk 的 Vassal 标签漏编号，而地图圆点印有 `333`（见 `zone-251` 截图）。因此引擎内部必须使用 `zone-###`，不能以印刷编号作为唯一主键。Vassal 的 `Sapce`/`Bpx` 拼写已在 `kind` 字段标准化，原标签仍保留。

## 后续开发所需素材与数据

| 优先 | 需要的资源或决定 | 用途与当前缺口 |
|---|---|---|
| P0 | 印刷地图源文件或更高分辨率分层版（若有 PSD/SVG/AI 等） | 将浅色弯曲道路、Road 2、特殊框区连线与国界分层；减少背景纹理造成的假线。现有 6675 × 5175 JPEG 可继续人工核对。 |
| P0 | 全图连线复核表或设计师/出版方确认的邻接清单 | 对照所有印刷线端点查漏，并判定被城市插画遮住的连接、海路、远东框区和特殊箭头。 |
| P0 | 逐个图例属性审校 | 308 区域的最终 terrain、fortress、supply source、port、resource center、VP、home region 等。`map_regions.csv` 中的候选地形仅用于加速审校。 |
| P0 | 规则条款到路线属性的对照 | 把 river crossing、Road 2 停止限制、铁路 SR、限制线和特殊出入条件编码为数据及判定函数。可从现有规则英文转写与辅助卡开始。 |
| P1 | Vassal 2.1 地图与 2020 v2.3/2.3p 规则/地图版次的差异确认 | 避免把旧模组的地图印刷连接当成新版的唯一权威。 |
| P1 | 一套官方场景起始放置与坐标映射的确认 | 验证点击多边形、部队布置、框区显示以及初始控制；现有 `.vsav` 尚未解码。 |
| P1 | 交互地图标注审校界面 | 逐块勾选所有线端、登记连接类型及特殊符号，回看每条截图；审校后可做邻接连通性和规则路线回归测试。 |

## 验证与复现

运行 `tools/validate_map_graph.py` 会校验 308 个区域、名称与截图路径、无重复/自环边、合法端点、每条连接的证据截图及 `confirmed_visual` 标记。本次输出：`308 regions; 356 confirmed edges; 305 covered; 3 without`。这项结构校验不等于对全部邻接作完备性证明。

生成顺序为：`map_atlas.py` → `route_sheets.py`（其余候选截图由相同裁图函数生成）→ `probe_roads.py` → `classify_spaces.py` → `enrich_map_regions.py` → `zone_crops.py` → `build_confirmed_edges.py` → `build_map_review_queue.py` → `validate_map_graph.py`。`build_confirmed_edges.py` 的纳入/排除序号是本次逐图审核记录；若底图或候选算法变动，应重新审图，不能直接沿用这些序号。
