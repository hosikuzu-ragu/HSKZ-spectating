# HSKZ-spectating TS 移行ノート

HSKZ-spectating（全24ファイル・約1,800行の JS）を TypeScript 化した際の判断と注意点。
元の挙動は変えていない（ロジックの改善・リネームなし、型付けのための最小限の書き換えのみ）。

## 構成の判断
- repo ルート = パックルート。`scripts/` の階層をそのまま `src/` に写した
  （`src/main.ts`、`src/core/…`、`src/modules/…`、`src/utils/…`）。
  ビルド成果物は従来どおり `scripts/main.js`（esbuild バンドル、manifest の entry と一致）。
- **EventManager は移植しなかった。** `@hosikuzu/shared` の
  `core/EventManager/stable` から import する形に置き換えた
  （依存は `github:hosikuzu-ragu/minecraft-script-shared#v2.10.0-1` でタグ固定）。
  利用箇所は元のとおり2箇所のみ: notifications の `worldLoad`、
  spectating/eventhandler の `playerGameModeChange`（どちらも worldAfterEvent）。
  生成スクリプト `util-generate-types-n-signals.js` も持ち込んでいない（shared 側の責務）。
- CustomCommandManager / Scheduler / logger / math は今回パック内に TS 化して残した
  （shared への切り出しは次回判断）。
- manifest.json は内容を変更せずそのまま収録。pack_icon.png は repo に既存のため含めていない。
- package.json の version は manifest に合わせて 1.0.3 にした。
- import の拡張子は元の混在（`.js` 付き / 拡張子なし）から、shared の流儀に合わせて
  `.ts` 付きに統一した。バンドル時に解決されるため成果物への影響はない。
- 型だけの import（`StartupEvent`、`CustomCommandOrigin`、`Player`（manager / form）など）は
  `import type` に分けた。実行時に必要なもの（`instanceof Player` を使う commands 等）は通常 import のまま。

## target を ES2022 に上げた（テンプレートからの唯一の逸脱）
- テンプレートの tsconfig / build.mjs は target ES2020 だが、そのままだと
  math ユーティリティの `static length()` が TS2699
  （`Function.length` との衝突）でエラーになる。ES2020 向けの出力では静的メンバーが
  代入形式で emit される前提のため、TS が組み込みプロパティとの衝突を検出する。
- 元の JS 自体、static クラスフィールドや `#` プライベートといった **ES2022 の機能を
  すでに使っており、ゲーム上でも変換なしで動いている**。そのため target を
  ES2022 に揃えるのが実態に合っていると判断し、tsconfig と build.mjs の両方を変更した。
  （general-timer など同じ HKlibs 系を使うパックでも同じ判断になる見込み。）

## vanilla-data は入れていない
- 全ソースを確認し、`@minecraft/vanilla-data` を参照するコードは存在しない。
  ベクトル型も `@minecraft/server` の `Vector2` / `Vector3` / `VectorXZ` で足りている。
  そのため dependencies には `@hosikuzu/shared` のみを入れた。

## 型付けで判断した箇所
- CustomCommandManager のハンドラ型は元の JSDoc どおり
  `(origin: CustomCommandOrigin, ...args: any[]) => CustomCommandResult | undefined` とした。
  `any[]` は元の設計（コマンド引数は登録側の責任で解釈する）そのもので、移行に際して変えていない。
  commands 側の第2引数 `selectedPlayers` はこの rest 経由で `any` になる（元の JS と同じ緩さ）。
- `CustomCommand` オブジェクトの組み立ては、元の `name / description / permissionLevel` の
  undefined チェックで TS の絞り込みが効くため、そのまま型付きで通った。
- math ユーティリティは元の「クラス式を const に束縛し別名で export」する形を維持した
  （`const _Vector3 = class {…}` → `export const vec3utils = _Vector3`）。
  ES2022 target では `#` プライベート静的フィールド含め問題なく通る。
- 上記以外で型が合わず逃げた箇所はない（`any` の新規導入なし）。

## 挙動に関する注意（元のコードの癖・移行でもそのまま保持）
- **vec3utils.dot の第3項が `v1.x * v2.z`** になっている（本来は `v1.z * v2.z` と思われる）。
  元の実装のまま移植した。使う場合は注意（現行の利用箇所 loop では dot は未使用）。
- **vecXZutils.dot の第2項が `v1.x * v2.z`** になっている（本来は `v1.z * v2.z` と思われる）。
  こちらも元のまま。
- vec2utils / vecXZutils はパック内のどこからも import されていない（使われているのは
  vec3utils のみ）。欠落ではなく一式として移植してある。
- commands の `setspectating` ハンドラの権限条件は `&&` と `||` の優先順位に依存した
  書き方だったため、意味を変えずに括弧で優先順位を明示した。
- manager の視点解除パスは「state が無い場合はメッセージを送らない」など処理順に意味があるため、
  順序・分岐を元のまま保持した。
- Scheduler.register の戻り値はタスクの id と同値のグローバルカウンタ（元の仕様どおり）。
- manifest の `min_engine_version` は `[1, 26, 0]`、API ピンは server 2.10.0。
  元の内容を変えずに収録したが、組み合わせとしては元からそうなっていた点だけ留意。

## 検証結果（ステージングで実施）
- `npm install` 成功（`@hosikuzu/shared` は GitHub のタグ `v2.10.0-1` から取得）。
- `npm run check`（tsc --noEmit）: **エラー 0 件**。
- `npm run build`（esbuild）: 成功、`scripts/main.js`（23.5kb）生成。
  バンドル内を確認し、`@minecraft/server` / `@minecraft/server-ui` は external の
  import として残り、本体コードは含まれていないこと、shared の EventManager が
  バンドルに含まれていることを確認した。`node --check` でも構文 OK。
- 実機（ゲーム内）での動作確認は未実施（今回の対象外）。
