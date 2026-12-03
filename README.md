# HSKZ-spectating

Minecraft Bedrock 用ビヘイビアパック（Script API / TypeScript）。
repo のルート = パックのルート。

## 置き方
- `development_behavior_packs/HSKZ-spectating` からこの repo フォルダへ
  ジャンクションを張ると、ビルド結果がそのままゲームに読まれる。

## 使い方
```
npm install
npm run watch   # 保存のたびに scripts/main.js を再バンドル
npm run check   # 型チェック（tsc --noEmit）
npm run build   # 一回だけバンドル
```

## ルール
- ソースは `src/` の TypeScript のみ。`scripts/` はビルド成果物なので手で触らない。
- `scripts/main.js` はコミットする（clone しただけでゲームが読める状態にする）。
- manifest.json の script モジュールの entry は `scripts/main.js` を指す。
- EventManager はパック内に持たず、`@hosikuzu/shared`（git 依存、タグ固定）の
  `core/EventManager/stable` から import する。
- 移行時の判断や注意点は `MIGRATION-NOTES.md` を参照。
