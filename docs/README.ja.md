<p align="center"><img src="ketu.svg" width="82" alt="Ketu"></p>
<h1 align="center">课途 · Ketu</h1>
<p align="center">WeChat に届く家庭教師の募集を、移動時間と報酬で比較。</p>
<p align="center"><a href="../README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <strong>日本語</strong></p>

<p align="center">
  <a href="https://github.com/xyyfwz/ketu-android/releases/download/v1.4/Ketu-1.4.apk"><strong>APK 1.4 をダウンロード</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/xyyfwz/ketu-android/releases/tag/v1.4">リリース</a> &nbsp;·&nbsp;
  <a href="guide.zh-CN.md">設定ガイド（中国語）</a> &nbsp;·&nbsp;
  <a href="../CHANGELOG.md">各バージョンで改善した点</a>
</p>

<p align="center">
  <a href="https://xyyfwz.github.io/ketu-android/"><strong>スマートフォン用ダウンロードページ</strong></a> · <a href="https://xyyfwz.github.io/ketu-android/#compare">移動時間を含めた時給を試算</a><br>
  <a href="https://xyyfwz.github.io/ketu-android/"><img src="download-qr.png" width="120" alt="QR コードを読み取るとダウンロードページが開きます。"></a><br>
  QR コードを読み取るとダウンロードページが開きます。
</p>

WeChat 内でダウンロードできない場合はスマートフォンのブラウザーで開いてください。「ダウンロード」から APK をタップしてインストールします。

<p align="center">
  <img src="screenshots/list.png" width="30%" alt="移動時間と報酬による案件一覧">
  <img src="screenshots/compare.png" width="30%" alt="2 件の比較">
  <img src="screenshots/dark.png" width="30%" alt="ダークモード">
</p>

Ketu（课途）は、中国語の家庭教師の募集を整理する Android アプリです。WeChat のメッセージをまとめて貼り付けると、学年、科目、場所、授業時間、報酬を案件ごとに確認できます。データは端末内に保存されます。アプリの画面表示と文章解析は簡体字中国語に対応しています。

## 移動時間を含めると、どちらがお得？

どちらも 1 回 2 時間の授業でも、往復の移動時間を含めると実質時給が逆転します。

| 案件の例 | 提示時給 | 片道 | 1 回の報酬 | 実質時給 |
| --- | ---: | ---: | ---: | ---: |
| 数学 | 130 元 | 20 分 | 260 元 | **97.50 元** |
| 英語 | 150 元 | 45 分 | 300 元 | 85.71 元 |

実質時給は、1 回の報酬を授業時間と往復の移動時間の合計で割った値です。往復は片道の 2 倍とし、交通費と仲介手数料は差し引きません。アプリでは整数に丸めて表示します。

## 使い方

1. Android 8.0 以降の ARM 端末に APK をインストールします。旧版から更新する際は先にバックアップを取ってください。GitHub へのログイン、パソコン、コマンド操作は不要です。
2. 「导入」で募集文を貼り付けるか、「填入示例」でサンプルを試します。[案件の区切り](screenshots/import.png)、重複、未入力の項目を確認して保存します。
3. 「设置」で出発地を指定します。移動時間と距離は手入力できます。[高徳地図（AMap）を設定](guide.zh-CN.md)すると、バスや地下鉄の経路を検索できます。取り込み後に自動で更新され、一覧を下に引いて再検索することもできます。
4. 「对比 / 批量」で週あたりの移動時間と収入を比較します。詳細画面で[仲介担当者への問い合わせ文](screenshots/message.png)を編集してコピーし、WeChat に貼り付けて送信します。

## 案件の絞り込み

- [おすすめ度](screenshots/ranking.png)をタップすると、移動時間、実質時給、希望科目や学年の内訳が分かります。[除外キーワード](screenshots/preferences.png)で非表示にした案件は後から確認できます。
- 地下鉄の乗り換えがなく徒歩区間が短い案件を絞り込み、「地图」で場所と移動時間を確認できます。
- 「顺路」では近くの案件を探せます。2 件を手動で選んで[教室間の移動時間](screenshots/pairs.png)を方向別に調べ、授業の時刻に間に合うか確認してください。
- 「设置 → 外观」でライト、ダーク、システム設定のいずれかを選べます。

貼り付けた文章は端末内で解析します。WeChat の履歴は読み取りません。地図機能では検索地点や経路の起点・終点などが AMap に送信されます。住所が大まかな場合は 10 分以上の誤差が生じることがあります。画面例はすべて模擬データです。

[設定とバックアップ（英語）](guide.en.md) · [ビルドとテスト](development.md) · [開発への参加](../CONTRIBUTING.md) · [変更履歴](../CHANGELOG.md)
