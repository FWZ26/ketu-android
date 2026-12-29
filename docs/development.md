# 构建与测试 · Development

[项目首页](../README.md) · [English overview](README.en.md) · [参与项目](../CONTRIBUTING.md)

## 项目结构 · Layout

| 路径 | 用途 |
| --- | --- |
| [app/src/main/AndroidManifest.xml](../app/src/main/AndroidManifest.xml) | 应用版本、系统要求与权限 · Version, Android compatibility and permissions |
| [app/src/main/assets](../app/src/main/assets/) | 本地 WebView 界面，分单、推荐及配对逻辑 · UI and local parsing, ranking and pairing |
| [app/src/main/java/cn/ketu/tutor](../app/src/main/java/cn/ketu/tutor/) | Android 接口、高德搜索和地图、表格导出 · Native bridge, maps, transit and Excel export |
| [app/src/main/res](../app/src/main/res/) | 图标与主题 · Android resources |
| [tests](../tests/) | 文本、通勤、文档及模拟交互测试 · Unit tests and simulated UI fixtures |
| [docs](./) | 使用指南、多语言介绍和模拟截图 · Guides, translations and screenshots |
| [build.ps1](../build.ps1) | Windows 构建入口 · Windows build script |

## 构建环境 · Building on Windows

使用 PowerShell、完整的 JDK 21 和 Android SDK 命令行工具。将 `JAVA_HOME` 指向 JDK 根目录，或在本机的 `local.properties` 写入一行 `java.home=C:\path\to\jdk-21`。构建脚本直接调用 Android 工具，无需 Gradle。

Use PowerShell with JDK 21. Set `JAVA_HOME` to the JDK root or specify `java.home` in the untracked `local.properties`. Place these dependencies under the repository root, preserving the SDK archives’ internal layout. The script invokes the build tools directly.

| 依赖 · Dependency | 本机路径 · Local path |
| --- | --- |
| [Android Build Tools 35.0.0](https://dl.google.com/android/repository/build-tools_r35_windows.zip) | `.tools/android-15/` with aapt2.exe, zipalign.exe and lib/ |
| [Android SDK Platform 35](https://dl.google.com/android/repository/platform-35_r02.zip) | `.tools/android-35/android.jar` |
| [高德搜索 · AMap Search 9.7.1](https://repo.maven.apache.org/maven2/com/amap/api/search/9.7.1/search-9.7.1.jar) | `.tools/search.jar` |
| [高德地图 · AMap Maps 10.0.600](https://repo.maven.apache.org/maven2/com/amap/api/3dmap/10.0.600/3dmap-10.0.600.jar) | `.tools/map-10.0.600.jar` |

```powershell
.\build.ps1
```

默认生成 `dist/Ketu-1.4.apk`。如需另存测试包可执行 `.\build.ps1 -OutputDirectory build/check-release`。脚本校验两个高德 SDK 的 SHA-256，完成签名和对齐检查。

The first build creates local signing material under `.private/`. Back it up securely. Only a build signed with the original key can update that installation. Use your own build’s SHA1 fingerprint for AMap. The build needs no personal AMap key.

首次构建会在 `.private/` 生成签名文件和口令。升级已安装的版本须使用其原有签名。请安全备份，勿提交签名材料。自行构建后，在应用设置中查看该包的 SHA1，再配置高德。

## 自动测试 · Offline tests

从仓库根目录运行。使用 Node.js 22 或更高版本和 JDK 21。下面的 Java 命令需要已设置 `JAVA_HOME`。不需要安装 npm 依赖或配置高德。

Run from the repository root with Node.js 22+ and JDK 21. Set `JAVA_HOME` for the Java commands. No npm dependencies or live AMap queries are needed.

```powershell
node --test tests/parser.test.js tests/jobs.test.js tests/planner.test.js tests/docs.test.js
New-Item -ItemType Directory -Force build/lookup-test | Out-Null
& "$env:JAVA_HOME\bin\javac.exe" --release 8 -encoding UTF-8 -d build/lookup-test app/src/main/java/cn/ketu/tutor/AddressLookup.java tests/AddressLookupTest.java
& "$env:JAVA_HOME\bin\java.exe" -cp build/lookup-test cn.ketu.tutor.AddressLookupTest
```

## 界面与真机验证 · UI and device checks

运行 `node tests/ui.js` 在 `tests/tmp/` 生成模拟页面。用浏览器打开其中的场景文件，例如 `compact.html`、`pairs.html` 或 `inquiry.html`。标题显示 PASS 即断言通过。`index.html` 是内部入口。

Run `node tests/ui.js` and open individual scenario pages under `tests/tmp/` in a browser. The title changes to PASS when assertions finish. The fixtures simulate the Android bridge and routes. Check live map rendering, transit, clipboard access, updates and backup restoration separately on Android.

## 发布 · Release

核对清单版本和变更日志，验证 APK 签名并对照旧版证书。把 APK 和 SHA-256 校验文件附在对应版本的 GitHub Release 中。不要提交个人 Key、签名文件、聊天记录、真实订单、备份及构建目录。

Check the manifest, release notes, APK signature and update compatibility. Attach the APK and checksum file to the versioned GitHub release. Keep build output, personal keys, signing material, chats and backups out of Git.
