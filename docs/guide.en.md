# Installing and using Ketu 1.4

[English overview](README.en.md) · [简体中文](guide.zh-CN.md) · [Release assets](https://github.com/xyyfwz/ketu-android/releases/tag/v1.4)

## Install or update

1. Open the [mobile download page](https://xyyfwz.github.io/ketu-android/) and tap the green button, or download [Ketu-1.4.apk](https://github.com/xyyfwz/ketu-android/releases/download/v1.4/Ketu-1.4.apk) directly. No GitHub account or command line is required. If WeChat blocks the download, open the link in your phone’s browser. GitHub's source archives are for developers.
2. Use an ARM Android phone running Android 8.0 or newer with an up-to-date Android System WebView. The APK includes arm64-v8a and armeabi-v7a libraries. If you download on your computer, transfer the file to the phone over USB.
3. For an upgrade, first use **设置 → 备份数据** to export a backup. Open the APK and choose Update. Versions 1.2, 1.3 and 1.4 from this build line have the same signing certificate. Keep the previous app installed. Uninstalling erases local data.
4. For an optional integrity check, the SHA-256 digest is in [SHA256SUMS.txt](https://github.com/xyyfwz/ketu-android/releases/download/v1.4/SHA256SUMS.txt).

## Try a batch

Open **导入** and paste the offers. Try **填入示例** for sample data. Select **识别并预览** to review the result. **待核对** shows incomplete, duplicate, similar or excluded listings. Check each listing against its own source text. Duplicates and similar entries are initially unchecked.

Use **调整分单** to put `---` on a line between two listings. Remove a separator to merge them. **按分隔行预览** reprocesses edited blocks. Choose **导入已选** to save. Tap the grade and subject to see details. Long-press a card to edit it.

## Travel and maps

1. In **设置**, set the city, telephone area code and departure point, then tap **保存偏好**. Guangzhou and 020 are the defaults. Changing the starting point or city clears manual commute estimates. You can enter minutes and kilometers manually without a key.
2. For transit routing, use an Android SDK key from [AMap](https://lbs.amap.com/). Review [terms](https://lbs.amap.com/pages/terms/) and [usage limits](https://lbs.amap.com/pages/base_service_price) for your intended use. Select **查看注册步骤和签名信息** for the package name `cn.ketu.tutor` and the signing SHA1 fingerprint for your installation.
3. Enter the key only on the phone. Review the [AMap privacy policy](https://lbs.amap.com/pages/privacy/), then enable queries if you agree. Opening the map for the first time also requires consent. No live GPS access is needed.
4. Pull down to refresh the current list. Each import refreshes eligible listings, starting with new ones. Manual estimates, excluded or inactive listings and missing addresses are skipped. Matched locations are reused during the session. **换个地点重算** changes an ambiguous match.
5. Tap **地图** for the current selection. Tap a shared marker repeatedly to switch listings. **顺路** checks straight-line distances up to 3 km, or up to 8 km for a shared metro line or station. Select any two active listings to check transfers beyond that range. Request travel time in either direction and compare the actual lesson times yourself.

## Ranking and contact

Commuting contributes up to 55 points, effective pay 25 and convenience 10. Subject and grade preferences add up to 5 each when set. Scores are scaled to 100 over enabled factors. Keyword exclusions are literal and can match negated phrases. Check the hidden list before removing a rule.

Open the listing and choose **复制询问文案** to copy a draft. Expand **查看或修改询问文案** to edit it first. Changes to the draft last only while this view is open. You control what gets sent in WeChat.

## Data and backups

The list stays on the device. When enabled, AMap processes search locations, route endpoints, map areas and relevant network and device information. Estimated routes and candidate locations are held for the session. Road-level matches may be off by more than ten minutes.

**恢复备份** merges a JSON backup and skips duplicate identifiers or identical source text. Excel exports are for reading. Neither export includes your key or AMap route results. Keep exports private because they can contain addresses and original messages.
