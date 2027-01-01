# 大穴の探窟記

**[ワールドと案内図のZIPをダウンロード](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/world-1.21.4.zip)**　｜　[映像とソース](https://github.com/oryuuuuuuAI/cavern-flight)　｜　[WorldEdit用データ](https://github.com/oryuuuuuuAI/cavern-flight/tree/worldedit-1.21.4)

Minecraft Java Edition 1.21.4 用の非公式探索ワールドです。オースから深界六層へ、10の駅を巡ります。ゲーム本体に追加のModやリソースパックを入れずに遊べます。

## 最初にすること

1. ZIPを展開します。外側のフォルダを開き、`level.dat`、`region`、`datapacks` が入った **`Cavern-Expedition`** を探します。
2. そのフォルダを丸ごと `saves` に入れます。同名のワールドがあれば新しく展開した方の名前を変えてください。
3. Java版 1.21.4 で「シングルプレイ」を選び、「大穴の探窟記」を開きます。

| 環境 | 標準の保存先 |
| --- | --- |
| Mac | Finderで ⌘ + Shift + G を押して `~/Library/Application Support/minecraft/saves/` を開く |
| Windows | エクスプローラーで `%APPDATA%\.minecraft\saves\` を開く |

起動構成ごとにゲームディレクトリを設定しているときは、その中の `saves` を使います。一覧に表示されない場合は `saves/Cavern-Expedition/level.dat` という配置になっているか確かめてください。

## 10駅の歩き方

手帳を手に持って右クリックし、2〜3ページの駅名を押すと好きな駅に転移できます。オースでは、出発地点で振り向くと2〜10番の直通門が並んでいます。

- 金の床で次の駅へ、水色の床で前の駅へ移動します。最後の橋の金の床はオースに戻ります。
- 紫の脇道の先ではアメジストの広場に立ってみてください。全10個の探窟印を集めると称号が表示されます。
- 入口に戻りたいときはチャットで `/trigger rescue` を実行します。大きく落下したときは自動で戻ります。
- `/trigger guide` で駅一覧と集めた印を確認できます。`/trigger journal` で手帳を再発行し、`/trigger lamp` で暗視を切り替えられます。

ZIP内の **`Cavern-Expedition-Guide.html`** をブラウザで開くと、各駅の地図と高低差を確認できます。眺望図は保存データのブロック配置から描いたものです。

映像の舞台は高さ制限に合わせて区画ごとに縮尺を調整し、動く構造物は静止した状態で配置しました。アドベンチャーモード、ピースフル、落下ダメージなしで開始します。

保存データの読み戻し、歩道の段差と頭上の空間、転移処理のシミュレーションを検査しています。Minecraft 本体での起動は未確認です。
