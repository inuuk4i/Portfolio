# Xで探した3D Web事例とプロンプト案

## 参考事例

| 出典 | このポートフォリオで確かめること |
| --- | --- |
| [Bruno Simon の公開投稿](https://x.com/bruno_simon/status/1998361646939689235)・[作品](https://bruno-simon.com/)・[ソース](https://github.com/brunosimon/folio-2025) | 道、明暗、目印で行き先が読めるか。入り口から一人目の「僕」までを、説明文を読む前に見つけられる構図にする。 |
| [C-na の公開投稿](https://x.com/c_na_dev/status/2110780275185566036)・[本人による実装解説](https://discourse.threejs.org/t/my-portfolio-is-a-retro-workshop-desk-you-can-actually-use/95359) | 部屋の装飾より、選択に物理的な手応えがあることを参考にする。人物が視線で反応し、作品を差し出すまでの流れを切れ目なく見せる。PCとスマホで同じ目的に到達できるかも確認する。 |
| [Artem Korenevych のX投稿一覧](https://x.com/artcreativecode)・[投稿の閲覧用ミラー](https://nitter.gq/artcreativecode) | コンセプト画像、3Dモデルの下地、Blenderでの仕上げ・リグ・アニメーションという工程を参考にする。まず小物一個で工程を試す。 |

Xの直接取得ができない投稿は、公開投稿のミラーや作者本人の制作解説で内容を照合した。以下はこのポートフォリオ用に書いた例。作例の公開プロンプトの引用ではない。

## 空間のコンセプト画像

> ブラウザで歩けるポートフォリオの最初の一場面を描く。人の目線の高さ。入口の手前に石畳、中央から少し外れた位置に一人の案内役。冷たい夕暮れの環境光と、顔・手を照らす暖色の灯り。石と木の素材差、前景・中景・背景の奥行き、人物の読みやすいシルエットを重視。文字や画面UIを入れず、同じ位置と構図で照明だけが異なる3案を出す。

## 3D小物の生成

> A compact outdoor workbench, stylized real-time game asset, warm ash wood top with rounded edges, two dark steel supports, softly worn corners, readable silhouette, one isolated object on a plain background.

色や形を先に揃えたいときは、正面・側面・背面の参照図から始める。生成後に寸法、見えない面、ポリゴン、材質、GLBの表示、利用条件を確認する。[Meshy公式のプロンプトテンプレート](https://help.meshy.ai/ja/articles/16103167-meshy-prompt-templates-for-3d-assets)・[参照画像の作り方](https://help.meshy.ai/en/articles/12005614-how-to-create-images-in-meshy)

## モーションの絵コンテ

> 同じ一人称カメラで、案内役が訪問者に気づく短い場面。接近をきっかけに視線、頭、肩の順に向きが変わり、片手を一度上げて挨拶し、自然に下ろす。入口のフレーム、目が合うフレーム、挨拶の頂点、動きが収まるフレームを示す。比較案は、先に視線だけが動く場合と、頭も同時に向く場合。表情・間・読みやすさを同じ構図で比較する。

## 実装依頼に渡す条件

> 実装範囲は一人称で「近づく、気づかれる、一作品を試す」一往復。見た目は選んだ基準画像、動きは絵コンテの順番を参照。PCとタッチ、動き軽減、作品への直接導線を用意し、決めた端末で表示と応答を確認する。変更点と確認結果を関連IssueのPRに記載する。
