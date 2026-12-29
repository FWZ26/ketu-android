<p align="center"><img src="ketu.svg" width="82" alt="Ketu"></p>
<h1 align="center">课途 · Ketu</h1>
<p align="center">把微信裡的家教訊息整理成清單，比較通勤時間與實際時薪。</p>
<p align="center"><a href="../README.md">简体中文</a> · <strong>繁體中文</strong> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a></p>

<p align="center">
  <a href="https://github.com/xyyfwz/ketu-android/releases/download/v1.4/Ketu-1.4.apk"><strong>下載 1.4 APK</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/xyyfwz/ketu-android/releases/tag/v1.4">版本發布頁</a> &nbsp;·&nbsp;
  <a href="guide.zh-CN.md">安裝說明（簡中）</a> &nbsp;·&nbsp;
  <a href="../CHANGELOG.md">各版本解決的問題</a>
</p>

<p align="center">
  <a href="https://xyyfwz.github.io/ketu-android/"><strong>手機下載頁</strong></a> · <a href="https://xyyfwz.github.io/ketu-android/#compare">試算通勤後的時薪</a><br>
  <a href="https://xyyfwz.github.io/ketu-android/"><img src="download-qr.png" width="120" alt="用手機掃描 QR Code 開啟下載頁。"></a><br>
  用手機掃描 QR Code 開啟下載頁。
</p>

如果在微信中無法下載，請用手機瀏覽器開啟。下載完成後，在「下載」中點選 APK 即可安裝。

<p align="center">
  <img src="screenshots/list.png" width="30%" alt="依通勤時間與收入排序的清單">
  <img src="screenshots/compare.png" width="30%" alt="並排比較兩份家教">
  <img src="screenshots/dark.png" width="30%" alt="深色模式">
</p>

課途是一款為家教老師設計的 Android 應用程式。一次貼上多則中文家教訊息，就能逐筆核對年級、科目、地點、時間與報酬。資料保存在手機上。此頁為繁體中文介紹，應用程式介面與訊息辨識使用簡體中文。

## 哪一份家教更划算？

假設兩份家教每次都上兩小時，把來回交通時間算進去，結果就會不同。

| 範例 | 報價 | 單程 | 每次收入 | 計入通勤後的時薪 |
| --- | ---: | ---: | ---: | ---: |
| 數學 | ¥130/時 | 20 分鐘 | ¥260 | **¥97.50/時** |
| 英文 | ¥150/時 | 45 分鐘 | ¥300 | ¥85.71/時 |

以單次收入除以上課與來回通勤的總時數，來回按單程的兩倍估算，未扣交通費和仲介費。程式內金額會四捨五入至整數。

## 開始使用

1. 在 Android 8.0 以上的 ARM 手機安裝 APK。若已有舊版，請先備份再直接更新。無需登入 GitHub，也不必使用電腦或命令列。
2. 點「导入」貼上訊息，或用「填入示例」試用。先[核對分單結果](screenshots/import.png)、重複項目與缺漏欄位，再儲存。
3. 在「设置」填寫固定出發點。可以手動輸入通勤時間和距離，也可以[設定高德地圖](guide.zh-CN.md)查詢公車與地鐵路線。匯入後自動更新，也可下拉重新整理。
4. 點「对比 / 批量」並排比較每週通勤與收入。在詳細資料中可[修改並複製詢問訊息](screenshots/message.png)，自行貼到微信傳送。

## 挑選家教

- 點[推薦分數](screenshots/ranking.png)查看通勤、時薪、科目與年級如何影響排序。透過[關鍵字排除](screenshots/preferences.png)暫時隱藏不合適的家教，之後仍可找回。
- 依地鐵直達與步行距離篩選，再點「地图」看地點分布及通勤時間。
- 點「顺路」找相近的地點，也可手選兩筆家教，分別查詢[兩個方向的交通時間](screenshots/pairs.png)。請另行確認上下課時間是否能銜接。
- 在「设置 → 外观」選擇淺色、深色或跟隨系統。

訊息在手機上處理，程式不讀取聊天紀錄。使用高德時會送出查詢地點或路線起訖點等資料。若地址只寫路段或區域，估計時間可能相差超過 10 分鐘。畫面使用模擬資料。

[安裝與備份（簡中）](guide.zh-CN.md) · [建置與測試](development.md) · [參與專案](../CONTRIBUTING.md) · [更新紀錄](../CHANGELOG.md)
