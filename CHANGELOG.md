# 更新日志与优化记录 · Changelog

[项目首页](README.md) · [手机下载页](https://xyyfwz.github.io/ketu-android/) · [GitHub Releases](https://github.com/xyyfwz/ketu-android/releases)

**按问题找版本**　[通勤推荐与顺路](#v14) · [微信多单串单](#v13) · [重复查地址与误触](#v12) · [地址太模糊](#v11) · [首版功能](#v10) · [下载和文档](#distribution)

日期取自项目提交记录。1.0–1.3 的版本链接指向当时的源码，1.4 起提供正式安装包。下文的操作示例使用当前界面名称。

Dates follow the commit history. Versions 1.0–1.3 link to source snapshots. Downloadable releases begin with 1.4. Website and documentation changes are listed separately.

<a name="v14"></a>

## [1.4](https://github.com/xyyfwz/ketu-android/releases/tag/v1.4) · 2026-12-29

### 从一堆订单里选出通勤合适的几单

| 遇到的问题 | 这次怎么改 | 怎么用 |
| --- | --- | --- |
| 报价高的单子可能路远，换一种排序又看不出是否适合自己 | 智能推荐优先考虑单程时间，同时计入综合时薪、换乘、步行、科目和年级偏好 | 点清单上的推荐分，看[每一项得分](docs/screenshots/ranking.png)。偏好可在设置中调整 |
| 住家、全职等不考虑的订单反复出现，还占用查路线的次数 | 关键词命中时先在导入预览中提示，保存后隐藏并跳过批量刷新 | 在「设置 → 推荐与排除」填词。按字面匹配，「不用住家」也可能命中，点排除提示可找回原单 |
| 逐单看地址，很难知道哪些课集中在同一区域 | 地图展示当前筛选中的地点，按通勤时间标色，同一坐标的订单可切换 | 点「地图」。缺坐标时可以补查地点，手填时长不会被改写 |
| 只看「直达」分不清公交和地铁，也看不出要走多远 | 区分含地铁、地铁直达和地铁直达且步行短，识别时排除地铁接驳公交 | 打开「筛选 → 地铁便利度」。短步行默认指全程合计不超过 800 米，可调整 |
| 两单从家出发都很近，却不知道下课后能否赶到下一单 | 先按地点、共同线路和上课日找组合，点选后才查两地之间的公交时间 | 在「顺路」里分别查 A → B 或 B → A。也能手选两单，需自行核对上下课时间 |
| 晚上看清单和对比表时，白色背景太亮 | 增加深色外观，支持跟随系统 | 在「设置 → 外观」切换，重新打开后保留选择 |
| 联系中介前要反复抄编号、核对缺项，容易把另一单的信息带过去 | 只用当前订单生成询问文案，带上已知编号、年级和科目，补问不明确的信息 | 在详情先修改或直接点「复制询问文案」，自行到微信粘贴发送 |

**注意**　自动算路、地图和查转场需要配置高德 Android SDK Key。顺路初筛用直线距离，默认 3 公里内，同地铁线或同站放宽到 8 公里。手选两单可以查更远的组合。转场按统一出发时间或查询时刻估算。

**验证范围**　[推荐与配对测试](tests/planner.test.js)覆盖接驳公交、共同上课日、排除词和文案隔离。[界面测试](tests/smoke.js)模拟补查地点、反向转场和修改文案。地图渲染和真实公交响应尚未在安卓真机上验证。

**English** · Compare offers by commute and effective pay, hide unsuitable jobs, distinguish direct metro rides from feeder buses and inspect locations on a map. Check travel between lessons in either direction. Dark mode and editable, single-listing inquiries reduce friction when reviewing offers.

[下载 APK](https://github.com/xyyfwz/ketu-android/releases/download/v1.4/Ketu-1.4.apk) · [SHA-256](https://github.com/xyyfwz/ketu-android/releases/download/v1.4/SHA256SUMS.txt) · [查看应用改动](https://github.com/xyyfwz/ketu-android/commit/1d89da951394b6842e3c73706289d63a67c9c32e)

<a name="v13"></a>

## [1.3](https://github.com/xyyfwz/ketu-android/tree/a59bc6196b5e934733b82e7b0fd453c86c2d40ab) · 2026-12-28

### 多条微信消息一起粘贴，更容易发现错分和缺项

| 遇到的问题 | 这次怎么改 | 怎么核对 |
| --- | --- | --- |
| 前一单缺地址或报价时，下一单的字段可能被并进来 | 先按编号、分隔行和重复字段判断边界，再逐段识别。补充了同一行多单、无编号和字段换序的处理 | 试着只给第二单写地址，第一单应显示地址缺失。每条都能展开「核对本单原文」 |
| 空行、多个上课时间或编号小标题可能导致拆错，重新粘贴又要重改 | 增加「调整分单」，按手动分隔行重新预览，原文没变化的订单保留编辑内容 | 两单粘连时插入独占一行的 `---`，同单被拆开时删去分隔行 |
| 消息很多时，缺字段、重复单和不明确的报价容易漏看 | 集中显示待核对项，无法确认的时薪保留待确认状态 | 点「待核对」。例如只写「300 元/次」且没有时长时，先补课时再比较时薪 |
| 同名地点可能匹配到另一个区，地铁出口和步行备注也会影响搜索 | 加强行政区核对，原地址未匹配时再尝试去掉出口或步行备注 | 看清「估算至」的地点。同名地点不在指定区域时，可能需要补充地址 |
| 来回翻卡片，难以比较每周总收入与花在路上的时间 | 加入通勤快筛、并排对比、每周往返时间和周收入 | 勾选两单后点「对比」。单程 20 分钟、每周 2 次，对应每周往返 80 分钟 |

**验证范围**　[分单测试](tests/parser.test.js)包含 338 种无编号连续两单的字段顺序、缺项和间隔组合。这个数字是测试用例数，不能当作真实微信消息的识别准确率。多名学生共用一条消息时仍建议核对原文。

**English** · Batch imports now check listing boundaries before extracting fields. Review missing data and correct splits without redoing unchanged entries. District checks reduce wrong matches, and side-by-side comparison makes weekly travel and income visible.

[查看分单预览](docs/screenshots/import.png) · [查看并排对比](docs/screenshots/compare.png) · [查看改动](https://github.com/xyyfwz/ketu-android/commit/a59bc6196b5e934733b82e7b0fd453c86c2d40ab)

<a name="v12"></a>

## [1.2](https://github.com/xyyfwz/ketu-android/tree/3e54673fea4cd6b4f08227bad35f7cbb05cf4745) · 2026-12-27

### 减少重复查地点、误触和逐条修改

| 遇到的问题 | 这次怎么改 | 怎么核对 |
| --- | --- | --- |
| 导入后还要判断哪些订单该重查 | 配置好起点和高德后，导入自动刷新一次，优先处理新单。下拉可刷新当前筛选结果 | 只想刷新几单时，进入批量模式勾选后下拉 |
| 已经选好的地址每次刷新都要重新搜索 | 同一次运行内复用成功匹配的地点，刷新仍查询公交路线 | 改报价或出发时间不会重新搜地点。改地址、切换城市或完全退出后重新打开，相关地点需要重新匹配 |
| 刷新途中改了地址或手填时间，旧查询结果可能覆盖修改 | 忽略已取消或与当前地址、手填值不相符的返回结果。刷新失败时保留上次可用结果并提示 | 下拉刷新会跳过手填通勤。若有失败提示，请留意当前显示的可能是旧路线 |
| 滑动清单或轻点空白处容易打开详情，编辑又要多点几次 | 缩小轻点查看区域，长按卡片正文约半秒进入编辑，滑动取消长按 | 点标题或「查看」打开详情，点地址、时间或空白处不会弹出详情 |
| 多条需要改同一个状态或备注，逐条处理费时 | 批量编辑、收藏和删除只作用于选中记录。全选限当前筛选结果，批量编辑留空的项目保持不变 | 先筛选再全选，核对已选数量。误操作可在 8 秒内点「撤销」 |

**验证范围**　[地址复用测试](tests/AddressLookupTest.java)检查连续刷新和换地址后的查询次数。[交互测试](tests/smoke.js)覆盖滚动、长按、筛选后全选、撤销和迟到的查询结果。

**English** · Pull down to refresh a selection or let import refresh eligible jobs. Reuse matched locations during the session, protect manual edits from stale results, and use smaller tap targets, long-press editing and undoable bulk actions.

[查看改动](https://github.com/xyyfwz/ketu-android/commit/3e54673fea4cd6b4f08227bad35f7cbb05cf4745)

<a name="v11"></a>

## [1.1](https://github.com/xyyfwz/ketu-android/tree/00d06e79c71987c0eb9967fd9572909f320b5719) · 2026-12-27

### 中介只给路名或片区，也能先估算通勤

| 遇到的问题 | 这次怎么改 | 怎么核对 |
| --- | --- | --- |
| 只有街道、路名或「某站附近」，导入后很难直接比较通勤 | 将原地址交给高德，必要时改用关键词匹配。可以用匹配点先估算 | 查看「估算至」和实际匹配地点，未匹配时可改地址后重试 |
| 同一名称有多个候选地点，逐单确认会打断批量查询 | 先选取匹配点继续查路线，保留原地址和可用候选 | 有多个候选时，在详情点「换个地点重算」 |

**精度限制**　长路、片区和同名地点可能相距很远，误差可能超过 10 分钟。接单前宜向中介确认小区或最近的站点。

**English** · Use road, area and nearby-station descriptions for an initial estimate. Review or switch the matched destination without rewriting the original listing. Approximate routes can be off by more than ten minutes.

[查看改动](https://github.com/xyyfwz/ketu-android/commit/00d06e79c71987c0eb9967fd9572909f320b5719)

<a name="v10"></a>

## [1.0](https://github.com/xyyfwz/ketu-android/tree/0807a92af2aed9b952b2163872840f4e1f73abcd) · 2026-12-27

### 首版解决的三个问题

| 使用场景 | 首版做法 |
| --- | --- |
| 消息散在不同微信群，需要反复翻聊天记录 | 粘贴一条或多条消息，提取年级、科目、地址、时间和报价，在本机整理、筛选和收藏 |
| 每次都要从同一个地方出发，逐单查路线费时 | 保存固定出发点，配置高德后查公交和地铁，也可手填单程时间及距离 |
| 只看报价容易忽略往返成本 | 用单次收入除以授课和往返总时长得到综合时薪。另可导出表格和备份记录 |

**English** · The initial Android app brought pasted WeChat offers into one local list. It compared transit estimates and effective hourly pay and supported manual entries and exports.

<a name="distribution"></a>

## 下载安装与项目文档 · 2026-12-29

以下改动只影响获取和了解课途的方式。已经安装 1.4 的用户无需重新安装。

| 遇到的问题 | 做了什么 | 现在从哪里看 |
| --- | --- | --- |
| 找到代码却不知道哪个文件能装，旧版改动也难找 | 将 APK 和校验文件放进正式发布页，整理四种语言的项目介绍及安装指南 | [1.4 发布页](https://github.com/xyyfwz/ketu-android/releases/tag/v1.4) · [项目整理](https://github.com/xyyfwz/ketu-android/commit/801a6bc1c3286238f5a30c343ecac778651743dd) |
| 仓库权限和代码下载入口挡住了普通用户 | 公开仓库，增加独立下载页和二维码。安卓手机无需登录或使用命令行，电脑上可以扫码 | [手机下载页](https://xyyfwz.github.io/ketu-android/) · [下载页改动](https://github.com/xyyfwz/ketu-android/commit/6af2147a9092cf7ddbcf416e55f17f5f2ae22962) |
| 安装前不清楚通勤对时薪影响多大，第一次使用也缺少示例 | 网页可拖动时间滑块试算，README 提供能直接粘贴的两条虚构消息 | [在线试算](https://xyyfwz.github.io/ketu-android/#compare) · [示例与指南](https://github.com/xyyfwz/ketu-android/commit/86b3fe1f7223d8cc05e184147eb17e51d985e27e) |
| 更新摘要只列功能，难判断自己的问题是否改过 | 按版本补充原问题、改动、核对方法和已知限制，下载页也能按版本展开 | [手机查看优化记录](https://xyyfwz.github.io/ketu-android/#updates) |

**English** · The public download page, QR code, interactive pay calculator and multilingual documentation make installation easier. The issue-by-issue history covers both app and distribution changes. These website updates require no app update.
