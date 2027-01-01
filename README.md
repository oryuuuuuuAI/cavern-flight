# 大穴を降りる

[![大穴と、その縁に広がるオースの街](docs/cover.jpg)](docs/preview.webm)

オースの赤い屋根をかすめ、雲と滝を抜けて深界六層へ。市場の灯りから、白い花畑、渦の中の潜水艇、遺跡にかかる橋までを、ひと続きの降下でたどります。

[約44秒の抜粋を見る（WebM・4.49 MB）](docs/preview.webm)

本編は 2 分 19 秒のワンカットです。この抜粋では 17 の場面を等速でつないでいます。音声はありません。後半にカメラが大きく回転する場面があります。

『メイドインアビス』を題材にした非公式のファン作品です。既存のボクセル映像の構図と進行を参考に、地形、建物、質感をコードで組み立てて描画しました。

## 遊び方・ダウンロード（v1）

以下は現在配布中の初版です。より大きく深いワールドへの次期アップデートは制作中のため、こちらの配布データとは分けて管理しています。

| 遊び方 | 必要なもの | ダウンロード |
| --- | --- | --- |
| ブラウザで探索（無料） | WebGL 2対応ブラウザのみ | **[ブラウザ探索ゲーム ZIP](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/browser-explorer.zip)** |
| Minecraftで探索 | Java Edition 1.21.4（ゲーム本体は別途必要） | **[ワールド ZIP](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/world-1.21.4.zip)** |
| WorldEditで建築 | Minecraft Java Editionと対応するWorldEdit | [建築データ75点 ZIP](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/worldedit-1.21.4.zip) |
| 映像の再生・生成 | Node.js / WebGL 2 | [映像ソース ZIP](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/main.zip) |

### ブラウザで歩く「大穴の探窟記」 — Minecraft不要

1. **[ブラウザ探索ゲーム ZIP](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/browser-explorer.zip)** をダウンロード・解凍します。
2. 中の `Cavern-Explorer.html` をChromeやEdgeなどのWebGL 2対応ブラウザで開き、「探窟を始める」を押します。Three.jsもHTMLに含まれているため、PCではオフラインで遊べます。追加インストール・Minecraft本体・サーバーは不要です。
3. 金色の探窟印に近づいて全10地点の印を集めます。「手帳」で地点間を転移できます。記録は開いたブラウザに保存されます。

| 操作 | PC | スマートフォン対応UI |
| --- | --- | --- |
| 移動 | WASD／矢印キー | 左のジョイスティック |
| 視点 | 画面ドラッグ／視点固定＋マウス | 画面をドラッグ |
| ジャンプ・ダッシュ | Space／Shift | ↑／走ボタン |
| 手帳・復帰・自由飛行 | J／R／F（画面上のボタンでも可） | 画面上のボタン |

飛行モードではSpace（↑）で上昇、Ctrl（↓）で下降できます。重い場合は「画質: 軽量」を選択してください。10地点はそれぞれ探索用に整備された区間で、手帳によって移動します。全地点の連続した徒歩移動ではありません。

[ブラウザ版のソースと詳しい説明](https://github.com/oryuuuuuuAI/cavern-flight/tree/browser-explorer#readme)。Chromiumで全10個の探窟印取得、セーブ復元、タッチUIでの移動を検証しました。モバイル実機と個別ブラウザでの動作は未確認です。

## Minecraftで歩く「大穴の探窟記」

**[ワールド本体をダウンロード（Java版 1.21.4・案内図付き ZIP）](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/world-1.21.4.zip)**

映像の地形をもとに、オースから深界六層の最後の橋までを10駅に分けました。灯りを追って歩くか、探窟手帳の駅名をクリックして好きな場所へ移動できます。各駅の脇道には探窟印がひとつずつあります。

1. ZIPを展開し、中の `Cavern-Expedition` フォルダを Minecraft の `saves` に入れます。目印はフォルダ直下の `level.dat` です。通常の保存先は以下の通りです。専用の起動構成でゲームディレクトリを指定した場合は、そのディレクトリの `saves` を使います。
   - Windows：`%appdata%\.minecraft\saves`
   - Mac：`~/Library/Application Support/minecraft/saves/`
2. [Minecraft Launcher](https://www.minecraft.net/ja-jp/download) で Java Edition 1.21.4 の起動構成を作り、「シングルプレイ」で「大穴の探窟記」を開きます。Bedrock版ではありません。遊ぶための追加Modは不要です。
3. 探窟手帳を右クリックして2〜3ページを開くと、行き先を選べます。迷ったときはチャットで `/trigger rescue` を実行します。

ZIP内の `Cavern-Expedition-Guide.html` をブラウザで開くと、10駅の眺望図、道順、座標をオフラインで確認できます。

[導入方法と操作ガイド](https://github.com/oryuuuuuuAI/cavern-flight/tree/world-1.21.4#readme)　／　[WorldEdit用の建築データをダウンロード（75点・ZIP）](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/worldedit-1.21.4.zip)　／　[建築データの使い方](https://github.com/oryuuuuuuAI/cavern-flight/tree/worldedit-1.21.4#readme)

ワールドと建築データは配布用ブランチに収録しています。保存データ全5,174チャンクの読み戻し、経路・転移のシミュレーションは確認済みです。Minecraft実機での起動検証は未実施です。`main` の「Code → Download ZIP」では映像のソース一式を取得できます。

## 映像版のプレビューをブラウザで見る（開発者向け）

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

本編は `out/abyss.mp4` に保存されます（フル尺MP4はリポジトリへ直接収録していません）。既定の出力は 1280 × 720、60 fps、8,340 フレーム、H.264、無音です。ソフトウェア描画には数時間かかることがあります。中断した場合は同じ環境で同じコマンドを実行すると、検査済みの区間から再開できます。

## 動作を確かめる

| コマンド | 内容 |
| --- | --- |
| `npm run build` | TypeScript の型検査と本番ビルド |
| `npm run check` | カメラと地形の交差、同じ時刻での描画の再現性 |
| `npm run check:continuity` | 照明や地形の切り替わり前後の画素差 |
| `npm run test:player` | ブラウザでの再生、シーク、画質切り替えなど |
| `npm run preview:video` | 本編から抜粋の WebM を再生成。FFmpeg の libvpx-vp9 が必要 |

Three.js と Vite を使用しています。描画に必要なデータはすべてローカルで生成します。

## About this fan project

This is an unofficial Made in Abyss–inspired procedural voxel recreation. The repository contains original generated geometry, textures and playable maps, not the reference video or reference frames. The browser edition can be played for free by downloading the ZIP above and opening `Cavern-Explorer.html` on a WebGL 2-capable browser. The Minecraft world requires the separately purchased Java Edition 1.21.4. All original rights belong to their respective owners. This project is not affiliated with Mojang or the original work's rights holders.
