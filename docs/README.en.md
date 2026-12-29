<p align="center"><img src="ketu.svg" width="82" alt="Ketu"></p>
<h1 align="center">课途 · Ketu</h1>
<p align="center">Compare tutoring offers from WeChat by travel time and earnings.</p>
<p align="center"><a href="../README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <strong>English</strong> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://github.com/xyyfwz/ketu-android/releases/download/v1.4/Ketu-1.4.apk"><strong>Download APK 1.4</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/xyyfwz/ketu-android/releases/tag/v1.4">Release notes</a> &nbsp;·&nbsp;
  <a href="guide.en.md">Setup guide</a> &nbsp;·&nbsp;
  <a href="../CHANGELOG.md">Problems addressed by version</a>
</p>

<p align="center">
  <a href="https://xyyfwz.github.io/ketu-android/"><strong>Android download page</strong></a> · <a href="https://xyyfwz.github.io/ketu-android/#compare">Try the commute calculator</a><br>
  <a href="https://xyyfwz.github.io/ketu-android/"><img src="download-qr.png" width="120" alt="Scan to open the download page on your phone."></a><br>
  Scan to open the download page on your phone.
</p>

If the download does not start inside WeChat, open this page in your phone’s browser. Tap the APK under Downloads to install.

<p align="center">
  <img src="screenshots/list.png" width="30%" alt="Tutoring offers ranked by commute and earnings">
  <img src="screenshots/compare.png" width="30%" alt="Two offers compared side by side">
  <img src="screenshots/dark.png" width="30%" alt="Dark mode">
</p>

Ketu is an Android app for tutors who receive job offers in Chinese on WeChat. Paste a batch of messages, review each listing, and compare subjects, grades, pay and door-to-door travel times. Your list stays on your phone. The app and text parser use Simplified Chinese.

## Which offer pays more for your time?

Consider two lessons that each last two hours. The longer trip changes the result.

| Example | Quoted rate | One way | Lesson pay | Effective rate |
| --- | ---: | ---: | ---: | ---: |
| Mathematics | ¥130/h | 20 min | ¥260 | **¥97.50/h** |
| English | ¥150/h | 45 min | ¥300 | ¥85.71/h |

The effective rate divides lesson pay by teaching time plus twice the one-way commute. Fares and agency fees are excluded. The app displays rounded amounts.

## First steps

1. Install the APK on an ARM phone running Android 8.0 or later. Back up existing records before updating in place. No GitHub sign-in, computer or command line is required.
2. Open **导入** and paste a few offers or tap **填入示例**. Review [separate listings](screenshots/import.png), duplicates and missing fields before saving.
3. Set a fixed starting point in **设置**. Enter travel estimates manually or [configure AMap](guide.en.md) for public transit and map features. Imports trigger a refresh. Pull down to refresh the current view.
4. Open **对比 / 批量** to compare weekly income and travel time. Open a listing to edit and copy a [message for the agent](screenshots/message.png), then paste it in WeChat yourself.

## Exploring the list

- Tap a [recommendation score](screenshots/ranking.png) to see how commuting, effective pay and subject or grade preferences affected it. [Keyword exclusions](screenshots/preferences.png) hide offers without deleting them.
- Filter for direct metro trips and short walks. Use **地图** to see the filtered offers on a map, color-coded by travel time.
- Open **顺路** for nearby lessons or select two offers manually. Request a [transfer estimate](screenshots/pairs.png) in either direction and check the actual teaching times before accepting both.
- In **设置 → 外观**, choose light, dark or system appearance.

## Privacy and estimates

Ketu processes pasted text locally and does not read your WeChat history. AMap features send location queries and route endpoints to AMap. Broad addresses can cause errors of more than ten minutes. Backups can contain private details. Screenshots use simulated data.

[Setup and backups](guide.en.md) · [Build and test](development.md) · [Contributing](../CONTRIBUTING.md) · [Version history](../CHANGELOG.md)
