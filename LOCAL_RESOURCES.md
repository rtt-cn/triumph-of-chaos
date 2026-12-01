# 运行图片包

源码通过 Git 协作，运行图片压缩包单独发送，不上传 GitHub。当前素材包是
`toc-local-resources-2026-12-02.zip`，放在项目根目录；压缩包及解压后的图片
均被 `.gitignore` 忽略。

朋友克隆源码后，将单独收到的压缩包放到与 `package.json` 同级的目录，执行：

```powershell
Expand-Archive -LiteralPath .\toc-local-resources-2026-12-02.zip -DestinationPath .
```

压缩包不包含额外的顶层文件夹。解压后路径如下：

```text
项目根目录/
  package.json
  rules.js
  play.js
  assets/                 地图、卡牌、算子、辅助表等运行素材
  cover.jpg
  cover.1x.jpg
  cover.2x.jpg
  thumbnail.jpg
```

压缩包只包含当前客户端引用的 891 张运行图片，包括卡牌背面、算子正反面、
动态轨道标记和四张封面/缩略图；另保留部署脚本需要的空 `assets/markers/`
目录。包内不含 Vassal 原件、PDF、审核裁切图、源码、数据库或缓存。
压缩包的 SHA-256 见同名 `.sha256.txt` 文件，
可用 `Get-FileHash -Algorithm SHA256 .\toc-local-resources-2026-12-02.zip` 核对。

已有同名素材时，先确认是否需要保留本地修改，再决定是否覆盖解压。
运行服务仍需按 README、docs/TOC_RUNBOOK.md 安装依赖；RTT 公共界面图标
由 server 项目提供。需要 Vassal/PDF 的素材重建与来源验证流程不能仅用此包
执行；涉及 RTT server 或 PoG 对照的流程需要相邻的对应项目。
