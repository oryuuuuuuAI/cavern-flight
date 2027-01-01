# 大穴の探窟記 — Browser Edition
Minecraft版や動画版とは独立した、Three.js / TypeScript製のブラウザ探索ゲームです。Minecraft本体・MOD・サーバーは不要。
映像用リポジトリの手続き的生成コード (feature/voxel-descent) を複製し、原本や参考画像・動画には変更を加えていません。描画は探索向けの単一パス・霧・テクスチャ方式に置き換えています。配布素材には参考画像や動画を含みません。
## すぐ遊ぶ（ダウンロード版）
このブランチの [Cavern-Explorer.html](Cavern-Explorer.html) はThree.jsを含む単体HTMLです。Code → Download ZIPで展開し、WebGL 2対応のブラウザでHTMLを開けば、インストールやインターネット接続をせずに遊べます。元の映像版およびMinecraft版は別ブランチに保存されています。

## 遊び方
- 画面表示から開始、WASD/矢印: 移動、マウスまたはドラッグ: 視点、Space: ジャンプ、Shift: ダッシュ。
- タッチ: 左のジョイスティックで移動、画面ドラッグで視点、右側のボタンでジャンプ。
- 手帳（Jキー）から10地点へ転移、各地点の金色の探窟印に近づくと自動取得。記録はブラウザ内で保持。
- 足場を外れ大きく落下した場合は自動復帰。Rキーでも復帰可能。飛行モード（Fキー）ではSpace上昇、Ctrl下降。
- 元の映像用地形のうち実際に地面を歩ける箇所に加えて、深い空洞などには探索用の新しい足場を設置しています。全エリアが連続した徒歩用マップではありません。各地点間は手帳で転移します。
## ソースから実行
Node.js 22.13以降を用意し、`npm ci`、`npm run dev`。本番ビルドは `npm run build`。
オフライン単一HTMLは、ビルド後に `python build-offline.py` で生成。Chrome / Edge / Safari など WebGL 2 対応ブラウザで開いてください。
Third-party: Three.js (MIT); license is included in THIRD_PARTY_three_LICENSE.txt.

## 検証
TypeScript/Viteビルド成功。全10地点の探窟印取得、全10地点からの移動、再読み込み後の保存維持、タッチジョイスティック操作をChromiumで検証しました。実機のFold7やMacでの確認はまだ行っていません。
