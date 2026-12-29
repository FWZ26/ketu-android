# 更新日志 · Changelog

[项目首页](README.md) · [English](docs/README.en.md) · [GitHub Releases](https://github.com/FWZ26/ketu-android/releases)

日期按项目提交记录整理。1.0–1.3 链接到各版源码，1.4 起在 GitHub Releases 提供安装包。

Dates follow the project history. Versions 1.0–1.3 link to their source snapshots. Installable GitHub releases start with 1.4.

## [1.4](https://github.com/FWZ26/ketu-android/releases/tag/v1.4) · 2026-12-29

- 智能推荐优先考虑通勤，点击分数可看明细。关键词排除可隐藏订单并跳过批量查路线。
- 新增高德地图总览、地铁直达和短步行筛选。顺路页支持按两地间的直线距离配对及双向公交转场查询。
- 支持跟随系统的深色模式，可在详情生成、编辑并复制询问中介的文案。
- 安装包包含 ARM 地图库。升级前请备份，保留旧版直接安装。

Commute-first ranking with a score breakdown, keyword exclusions, map overview, metro and walking filters, nearby lesson pairs with on-demand transfer estimates, dark mode and editable WeChat inquiry drafts. This build includes ARM map libraries.

[下载 APK](https://github.com/FWZ26/ketu-android/releases/download/v1.4/Ketu-1.4.apk) · [SHA-256](https://github.com/FWZ26/ketu-android/releases/download/v1.4/SHA256SUMS.txt) · [查看改动](https://github.com/FWZ26/ketu-android/compare/a59bc6196b5e934733b82e7b0fd453c86c2d40ab...v1.4)

## [1.3](https://github.com/FWZ26/ketu-android/tree/a59bc6196b5e934733b82e7b0fd453c86c2d40ab) · 2026-12-28

- 改进微信多单拆分、缺项核对和地址匹配，支持手动调整分单。
- 增加快捷筛选与并排对比，比较每周通勤、收入和综合时薪。

Improved batch parsing and address matching. Added manual split correction, quick filters and a side-by-side view of weekly travel and pay.

## [1.2](https://github.com/FWZ26/ketu-android/tree/3e54673fea4cd6b4f08227bad35f7cbb05cf4745) · 2026-12-27

- 支持下拉刷新、导入后自动刷新和本次运行内复用地点。
- 缩小轻点查看区域，增加长按编辑和批量操作。

Added pull-to-refresh, automatic refresh after import, location reuse, long-press editing and bulk actions. Narrowed the tap target for details.

## [1.1](https://github.com/FWZ26/ketu-android/tree/00d06e79c71987c0eb9967fd9572909f320b5719) · 2026-12-27

允许按道路和片区估算通勤，支持切换匹配地点。

Added estimates for approximate addresses and a way to choose another location match.

## [1.0](https://github.com/FWZ26/ketu-android/tree/0807a92af2aed9b952b2163872840f4e1f73abcd) · 2026-12-27

首版支持微信文本导入、高德公交查询、家教清单和综合时薪比较。

Initial Android app with WeChat text import, transit search, a local tutoring list and effective hourly pay comparisons.
