# 大穴を降りる

[![大穴と、その縁に広がるオースの街](docs/cover.jpg)](docs/preview.webm)

オースの赤い屋根をかすめ、雲と滝を抜けて深界六層へ。市場の灯りから、白い花畑、渦の中の潜水艇、遺跡にかかる橋までを、ひと続きの降下でたどります。

[約44秒の抜粋を見る（WebM・4.49 MB）](docs/preview.webm)

本編は 2 分 19 秒のワンカットです。この抜粋では 17 の場面を等速でつないでいます。音声はありません。後半にカメラが大きく回転する場面があります。

『メイドインアビス』を題材にした非公式のファン作品です。既存のボクセル映像の構図と進行を参考に、地形、建物、質感をコードで組み立てて描画しました。

## Minecraftで歩く「大穴の探窟記」

**[ワールド本体をダウンロード（Java版 1.21.4・案内図付き ZIP）](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/world-1.21.4.zip)**

映像の地形をもとに、オースから深界六層の最後の橋までを10駅に分けました。灯りを追って歩くか、探窟手帳の駅名をクリックして好きな場所へ移動できます。各駅の脇道には探窟印がひとつずつあります。

1. ZIPを展開し、中の `Cavern-Expedition` フォルダを Minecraft の `saves` に入れます。目印はフォルダ直下の `level.dat` です。
2. Java版 1.21.4 の「シングルプレイ」で「大穴の探窟記」を開きます。遊ぶための追加Modは不要です。
3. 探窟手帳を右クリックして2〜3ページを開くと、行き先を選べます。迷ったときはチャットで `/trigger rescue` を実行します。

ZIP内の `Cavern-Expedition-Guide.html` をブラウザで開くと、10駅の眺望図、道順、座標をオフラインで確認できます。

[導入方法と操作ガイド](https://github.com/oryuuuuuuAI/cavern-flight/tree/world-1.21.4#readme)　／　[WorldEdit用の建築データをダウンロード（75点・ZIP）](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/worldedit-1.21.4.zip)　／　[建築データの使い方](https://github.com/oryuuuuuuAI/cavern-flight/tree/worldedit-1.21.4#readme)

ワールドと建築データは配布用ブランチに収録しています。`main` の「Code → Download ZIP」では映像のソース一式を取得できます。

## 本編をブラウザで見る

Node.js 22.13 以降、npm、WebGL 2 が使えるブラウザを用意します。

```sh
npm ci
npm run dev
```

表示されたローカル URL を開き、地形の生成が終わるまで待ちます。再生ボタンかスペースキーで再生と一時停止、スライダーや各層のボタンで場面を移動できます。左右の矢印キーで 1 秒ずつ、Shift と左右の矢印キーで 1 フレームずつ移動します。再生中に重い場合は画質を「軽量」に切り替えてください。

## 動画を書き出す

Chromium または Google Chrome、FFmpeg（libx264）、ffprobe が必要です。ブラウザを自動検出できない場合は環境変数 `CHROME` に実行ファイルのパスを設定します。FFmpeg と ffprobe のパスは `FFMPEG`、`FFPROBE` で変更できます。

まず 99〜101 秒の区間を 30 fps で試すと、`out/test.mp4` が生成されます。

```sh
npm run render -- --start 99 --end 101 --fps 30 --scale 1
```

全編の書き出しと検査は次のコマンドで行います。

```sh
npm run render
npm run verify
```

本編は `out/abyss.mp4` に保存されます。既定の出力は 1280 × 720、60 fps、8,340 フレーム、H.264、無音です。ソフトウェア描画には数時間かかることがあります。中断した場合は同じ環境で同じコマンドを実行すると、検査済みの区間から再開できます。

## 動作を確かめる

| コマンド | 内容 |
| --- | --- |
| `npm run build` | TypeScript の型検査と本番ビルド |
| `npm run check` | カメラと地形の交差、同じ時刻での描画の再現性 |
| `npm run check:continuity` | 照明や地形の切り替わり前後の画素差 |
| `npm run test:player` | ブラウザでの再生、シーク、画質切り替えなど |
| `npm run preview:video` | 本編から抜粋の WebM を再生成。FFmpeg の libvpx-vp9 が必要 |

Three.js と Vite を使用しています。描画に必要なデータはすべてローカルで生成します。
