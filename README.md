# 课途 · 安卓家教清单

把微信里的一条或多条家教信息粘贴到课途，核对年级、科目、报价和授课时间，再按通勤距离、单程耗时或综合时薪筛选。

[安装与高德配置](dist/安装和高德配置.md) · [首次启动预览](dist/首次启动.png)

## 使用

1. 设置出发点、城市和区号。默认城市为广州。
2. 在「导入」粘贴消息，检查重复项和报价。地址只有路名、片区或“某站附近”也能直接查询。
3. 可在手机上配置个人高德 Android SDK Key 来查询公交和地铁路线，也可以手填单程时间和距离。
4. 在「清单」排序、筛选或收藏。综合时薪等于单次收入除以授课和往返通勤的总小时数，按去程的两倍估算往返。
5. 点卡片的年级科目标题或「查看」打开详情。长按卡片正文约半秒直接编辑。点「批量」可以勾选记录，再统一编辑、收藏或删除。全选只覆盖当前筛选结果。

## 刷新通勤

启用高德并设置出发点后，每次保存微信导入的家教都会自动刷新一次清单通勤，优先处理新记录。也可以在清单或收藏顶部下拉，松手后刷新当前筛选结果。批量模式下先选择记录，再下拉即可只刷新所选记录。查询期间可以停止。

本次运行中已匹配的起点、终点会复用，变更时间或报价不会重新搜索地址。刷新仍会请求公交路线。修改地址会清空该条旧通勤和手选地点，切换城市或区号后重新匹配。刷新跳过手填通勤、缺少地址、已失效和不考虑的记录。查询失败会标明原因，原有路线可继续参考。

高德先查询原地址。多个匹配结果会自动选取一个，批量查询不必逐条确认。清单会标明估算终点，详情里有多个候选时可点「换个地点重算」。路线距离和时间都以所选地点为准，宽泛地址的误差可能超过 10 分钟。

家教信息保存在手机本地。启用高德后，查路线时会向高德发送起终点等查询信息。路线结果和候选位置只保留在当前应用进程中。卸载前请导出 JSON 备份，并妥善保存含地址的文件。

## 在 Windows 上构建

使用 PowerShell 和完整的 JDK 21，设置 `JAVA_HOME` 指向 JDK 根目录。将下列依赖放到项目的 `.tools` 目录，保留各压缩包中的目录结构。

| 依赖 | 项目内的位置 |
| --- | --- |
| [Android Build Tools 35.0.0](https://dl.google.com/android/repository/build-tools_r35_windows.zip) | `.tools/android-15/`，包括 aapt2.exe、zipalign.exe 和 lib 目录 |
| [Android SDK Platform 35](https://dl.google.com/android/repository/platform-35_r02.zip) | `.tools/android-35/android.jar` |
| [高德搜索 SDK 9.7.1](https://repo.maven.apache.org/maven2/com/amap/api/search/9.7.1/search-9.7.1.jar) | 重命名为 `.tools/search.jar` |

在仓库根目录执行以下命令。

```powershell
.\build.ps1
```

脚本按清单版本生成 `dist/Ketu-1.2.apk` 并检查 APK 签名及对齐。最低系统版本为 Android 8.0，需较新的系统 WebView。

**签名与升级**　首次构建会在 `.private/` 生成签名密钥和口令。请另行安全备份。要覆盖升级已有安装包，须在构建前恢复原签名文件。使用新签名后，需要在高德平台登记对应的 SHA1。仓库不含签名文件、个人 Key、备份或编译产物。

## 开发和测试

- `assets/` 包含本地 WebView 界面和微信文本解析逻辑。
- `src/` 包含 Android 原生接口、高德公交查询和 Excel 导出。
- `node --test tests/parser.test.js tests/jobs.test.js` 测试解析、去重、时薪换算、筛选、批量编辑和刷新范围。
- `node tests/ui.js` 生成浏览器测试页面。用浏览器打开 `tests/tmp/` 中除 index.html 外的各个 HTML 页面。页面标题为 PASS 即表示断言通过。界面测试使用模拟的安卓接口和地图响应，涵盖长按与点击范围、批量撤销、下拉、自动刷新和查询期间再次导入等操作。
- 在项目根目录执行以下命令，离线检查道路、片区、同名候选、复用地点和失败后重试。

```powershell
New-Item -ItemType Directory -Force build/lookup-test | Out-Null
& "$env:JAVA_HOME\bin\javac.exe" --release 8 -encoding UTF-8 -d build/lookup-test src/AddressLookup.java tests/AddressLookupTest.java
& "$env:JAVA_HOME\bin\java.exe" -cp build/lookup-test cn.ketu.tutor.AddressLookupTest
```
