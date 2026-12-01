# Vassal 场景存档解码记录

`tools/decode_vassal_saves.py` 读取 `TofC_v2.1_r2/` 中的 14 份存档，不修改原件。ZIP 的 `savedGame` 项是 `!VCSK`：紧跟标记的第一字节是十六进制 XOR 键，后续字节经十六进制转换并与该键 XOR 后成为 UTF-8 命令流。14 份均解得 `begin_save`、`end_save`，无 UTF-8 替代字符。输出以原文件名命名的 `.txt`，另有：

- `inventory.csv`：源文件 SHA-256、解码文件、长度、命令段数与 stack 记录数。
- `stack_summary.csv`：每个存档在各 Vassal 面板上的 stack 数量。
- `global_properties.csv`：命令流末尾记录的全局轨道值。

例如 `Campaign Setup v4.vsav` 译文在 ToC 主地图上有 **129 条 stack 记录**，其全局轨道值为 RedVC=9、WhiteVC=10、RedRC=8、WhiteRC=7。一个 stack 可能含多枚算子，因此这不是部队数。下一步需按 stack 的 piece ID 反查各条 piece 命令，再用 `buildFile` 的 PieceSlot 与图像名称确定身份，用命令里的地图像素坐标与 `data/vassal_zones.csv` 匹配位置。卡堆和手牌也须按相同方式解析。存档属于 Vassal 2.1；完整战役正式布置仍以纸质地图及 FAQ 为准。
