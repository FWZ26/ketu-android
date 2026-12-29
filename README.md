<p align="center"><img src="docs/ketu.svg" width="82" alt="Ketu"></p>
<h1 align="center">课途 · Ketu</h1>
<p align="center">把微信里的家教消息整理成清单，算清每周要跑多久、每小时能赚多少。</p>
<p align="center"><strong>简体中文</strong> · <a href="docs/README.zh-TW.md">繁體中文</a> · <a href="docs/README.en.md">English</a> · <a href="docs/README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://github.com/FWZ26/ketu-android/releases/download/v1.4/Ketu-1.4.apk"><strong>下载 1.4 APK</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/FWZ26/ketu-android/releases/tag/v1.4">版本发布页</a> &nbsp;·&nbsp;
  <a href="docs/guide.zh-CN.md">安装与高德配置</a> &nbsp;·&nbsp;
  <a href="CHANGELOG.md">更新日志</a>
</p>

<p align="center">
  <img src="docs/screenshots/list.png" width="30%" alt="按通勤与收入排序的家教清单">
  <img src="docs/screenshots/compare.png" width="30%" alt="两单并排对比">
  <img src="docs/screenshots/dark.png" width="30%" alt="深色模式下的地铁筛选与推荐分">
</p>

**课途** 是一款面向家教老师的安卓应用。把中介发在微信里的多条消息一起粘贴进来，就能按年级、科目、上课地点和报价比较。记录保存在这部手机上，无需注册课途账号。

## 哪一单更值得跑一趟？

假设两单都在周六，每次上课两小时。把来回路上花的时间算进去，报价更高的一单可能反倒赚得少。

| 示例订单 | 报价 | 单程 | 单次收入 | 计入通勤后的时薪 |
| --- | ---: | ---: | ---: | ---: |
| 高一数学 | ¥130/时 | 20 分钟 | ¥260 | **¥97.50/时** |
| 初三英语 | ¥150/时 | 45 分钟 | ¥300 | ¥85.71/时 |

综合时薪按单次收入除以授课与往返总时长估算，往返按单程的两倍计算，未扣车费和中介费。以上为演算示例，应用内金额取整显示。

## 开始使用

1. **安装**　下载 [Ketu-1.4.apk](https://github.com/FWZ26/ketu-android/releases/download/v1.4/Ketu-1.4.apk)，在 Android 8.0 及以上的 ARM 手机上打开。已有旧版请先备份，再直接覆盖更新。仓库为私有时，下载需登录有权限的 GitHub 账号。
2. **导入**　在「导入」中粘贴消息，或点「填入示例」。检查分单、重复项和缺失字段后保存。[查看导入预览](docs/screenshots/import.png)
3. **查通勤**　在设置里保存出发点。可手填单程时间和距离，或配置个人高德 Android SDK Key，导入后自动查询公交和地铁路线。下拉可刷新。
4. **选单和联系**　点「对比 / 批量」勾选多单，比较一周花在路上的时间和收入。点详情里的「复制询问文案」，再到微信确认发送。

## 1.4 功能导览

| 想解决的问题 | 在哪里操作 |
| --- | --- |
| 优先看通勤短、科目合适的订单 | 清单默认「智能推荐」，点分数看[评分依据](docs/screenshots/ranking.png) |
| 隐藏住家、全职等订单 | 设置里的[推荐与排除](docs/screenshots/preferences.png)，命中词的记录可以找回 |
| 找地铁直达、少步行的订单 | 「筛选 → 地铁便利度」，短步行上限可以自己设 |
| 在地图上比较上课地点 | 「地图」按通勤时间标色，点标记可看订单 |
| 两节课之间来不来得及 | 「顺路」先按地点和线路筛选，再按需查[两个方向的转场时间](docs/screenshots/pairs.png) |
| 夜间使用 | 「设置 → 外观」切换深色、浅色或跟随系统 |
| 询问中介还缺哪些信息 | 详情里[修改或复制文案](docs/screenshots/message.png)，由你决定何时发送 |

## 数据与精度

- 微信文本在本机拆分，不读取聊天记录。无需系统定位权限，起点由你填写。备份和 Excel 可能含有私人地址，请妥善保管。
- 启用高德后，地点、路线和地图请求需要联网。路线和候选地点只在本次运行中保留。仅给出道路或片区时，估算误差可能超过 10 分钟。
- 截图使用模拟订单和路线。应用界面及消息识别使用简体中文，页面顶部可切换项目介绍的语言。

## 项目资料

[安装与常见问题](docs/guide.zh-CN.md) · [构建与测试](docs/development.md) · [反馈与贡献](CONTRIBUTING.md) · [历次更新](CHANGELOG.md)
