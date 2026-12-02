# 3D広場の参考

| 参照先 | 試作への反映 |
| --- | --- |
| [Bruno Simon のポートフォリオ](https://bruno-simon.com/) | 探索して見つける構成を参考に、地面の小道と照明で二人の居場所を見つけやすくする。 |
| [Musée du Monde](https://worldlabs.ai/labs/showcase/musee-du-monde) | 近づく行為で情報が開く構成を参考に、作業台に着いてから制作メモを開けるようにする。 |
| [Kenney Nature Kit](https://kenney.nl/assets/nature-kit) | CC0の環境モデル。樹木と岩の少ない面で形を読ませる表現を参照。 |
| [Quaternius Ultimate Animated Character Pack](https://quaternius.com/packs/ultimatedanimatedcharacter.html) | CC0の人物候補。身振りを増やす段階で、モデルとアニメーションの導入を検討する。 |

初版の樹木、岩、人物、作業台は Three.js の基本形状で組み立てた。人物の服、腕、色をコードから少しずつ変えられるようにしている。背景のモデルと光は `world.ts`、移動と反応距離は `scene.ts` で扱う。
