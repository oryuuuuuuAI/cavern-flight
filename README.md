# 大穴の探窟記　WorldEdit用の建築データ

**[WorldEdit用のZIPをダウンロード](https://github.com/oryuuuuuuAI/cavern-flight/archive/refs/heads/worldedit-1.21.4.zip)**　｜　[探索ワールド本体](https://github.com/oryuuuuuuAI/cavern-flight/tree/world-1.21.4)　｜　[映像とソース](https://github.com/oryuuuuuuAI/cavern-flight)

Minecraft Java Edition 1.21.4 用の Sponge Schematic v2 形式です。対象バージョンと使用中のModローダーに対応する WorldEdit を用意し、バックアップを取ったテスト用ワールドでお試しください。手帳や転移床の機能は探索ワールド本体に含まれます。

| フォルダ | 点数 | 内容 |
| --- | ---: | --- |
| `WorldEdit/Landmarks` | 10 | 市場、滝、時計など見どころの抜粋 |
| `WorldEdit/Tiles` | 55 | 1駅を複数のファイルに分割したもの |
| `WorldEdit/Layers` | 10 | 各駅の全体版 |

## 市場の抜粋で試す

1. ZIPを展開し、`WorldEdit/Landmarks/01_market.schem` をゲームディレクトリの `config/worldedit/schematics/` にコピーします。
2. クリエイティブで十分に広い場所を選び、チャットに `//schem load 01_market` と入力します。
3. `//paste -a` で空気を除いて貼り付けます。建物と重なる場所は上書きされます。直前の編集は `//undo` で戻せます。

大きなデータは環境によりメモリや編集上限に達する場合があります。分割版のファイルは同じ駅の入口の高さで、貼り付け位置と向きを変えずに順に貼ってください。詳しくは [日本語の使い方](WorldEdit/README_ja.txt) と [寸法・基準座標の一覧](WorldEdit/index.tsv) を参照してください。

全75点のファイルを読み戻してブロック配置を照合しました。WorldEdit 本体での貼り付けは未確認です。
