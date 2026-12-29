# wuwa-matrix — 鳴潮「終焉マトリクス編成板」

公開ページ（静的・サーバー費用なし）: https://sekiguchi-sechi.github.io/wuwa-matrix/
リポジトリ `sekiguchi-sechi/wuwa-matrix` の main ブランチ `docs/` を GitHub Pages で公開。**マスタデータの正本は `data.json`**（変更は git 履歴で追う）。
GitHub 操作は gh CLI（`C:\Program Files\GitHub CLI\gh.exe`、sekiguchi-sechi でログイン済み）。リポジトリ内の git config に user.name/email 設定済み。

## ファイル
- `data.json` … マスタ（正本）。`{characters:[...], periods:[...], updatedAt, source, defaultPeriod}`
  - characters: `{id("061"等3桁), name, attr(回折/気動/凝縮/消滅/焦熱/電導), rank(4|5), ver("3.7"), icon("img/c_xxx.webp" or ""), aliases?[別表記], upcoming?(true=未実装), standard?(true=恒常★5・漂泊者。演算力支援の対象外)}`
  - periods: `{id("s2-3"), label("S2-3"), ver("ver3.7"), dates(表示用), start("YYYY-MM-DD" 必須), end("YYYY-MM-DD"|""), verified(true|false), crisis[担当名], twice[2回出撃可=ヒーラー枠+担当], circuits[{name,text}], enemies[{name, attr, icon, desc}], support?{name,effect,text,need,limit}, note?}`
  - support = 特殊回路「演算力支援」（S3 = Ver4.0〜4.4 の全段階にある。**S3 の新しい期を追加するときは前期の support を引き継ぐ**。効果値が変わっていないかは確認）。無い期では画面にも出ない
  - enemies[].desc は「1ラウンド目で有効化\n<危機対応·…>\n本文\n\n2ラウンド目で有効化\n<危機進化·…>\n本文」の形式
  - ページは start/end から「今日の開催期間」を判定して初期表示・切替バナーに使う。periods の並びは start 降順にページ側で整える。verified:false は「要確認」表示
- `src/index.html`, `src/style.css`, `src/js/NN-*.js`（番号順に連結）, `src/vendor/`（SortableJS・html2canvas 同梱）
- `assets/img/` … キャラ/ボス画像（webp, 192px）。キャラは `c_character_NNN.webp`（初期分）または `c_<id>.webp`（追加分）
- `build.py` … `data.json` を検証して `docs/` を生成（index.html/style.css/app.js/data.js/vendor/img/.nojekyll）。`--check` で検証のみ。検証は id 重複・attr/rank・icon の実在・start の形式・crisis/twice の名前がキャラ一覧にあるか等。エラー時は非ゼロ終了で docs/ を触らない
- `docs/` … 生成物。手で編集しない
- `private/`（gitignore）… 参考サイト由来の ref-data.json と初期データ生成スクリプト。公開しない
- `.github/workflows/check.yml` … push 時に `build.py --check` と `docs/` の同期を検証

## マスタ更新の手順（定期タスク／「編成板を最新にして」）
1. `git -C C:\Users\mirai\wuwa-matrix pull --ff-only`
2. `data.json` を読み、Web（鳴潮Wiki* 共鳴者一覧・終焉マトリクス、Game8）で差分を調べる
3. 差分があれば `data.json` を編集（id・icon・並び順は保持。新キャラは id=既存最大+1、新期は先頭に追加し verified:false、start 必須）
4. 新キャラのアイコンが取れたら Python(PIL) で 192px 正方形 webp にして `assets/img/c_<id>.webp` に保存し icon に `img/c_<id>.webp`
5. `python build.py`（検証エラーが出たら直してから）→ `git add -A && git commit -m "data: ..." && git push` → 1〜2分で公開ページに反映（`gh api repos/sekiguchi-sechi/wuwa-matrix/pages --jq .status` が built）
6. 差分がなければコミットしない

## 変更履歴メモ
- 2026-09-12: Claude Artifact（管理用・提供用）を廃止して GitHub Pages に一本化。同日リファクタリング（src/ 分割・管理用コード削除・検証つき build・ライブラリ同梱・CI 追加）
- 編成・所持はユーザーのブラウザ localStorage にのみ保存（サーバー側には何も持たない）
- 2026-11-22: ローテ機能を追加（`src/js/65-rotations.js`）。ヘッダー「ローテ登録」でキャラ3人＋区分別の手順を登録し、各チームはプルダウンでローテを紐づけ→ボタンでモーダル閲覧。チームのメモ欄は廃止（既存メモは「旧メモ」として表示・削除可）。state は v4（`rotations[]`、team.`rot`）

- 2026-12-29: S3-1(Ver4.0) と特殊回路「演算力支援」を追加（`src/js/67-support.js`、state は v5・team.`sup`）。選んだ3人は疲労度を全消費＝他チームに入れられない扱い
- 2026-12-30: キャラ一覧の上に、たためる「絞り込み・並びかえ」欄を追加（属性の複数選択・属性順）。設定は state.ui の `attrs` / `sort` / `filterOpen`
- ボスのバナー画像（436x114）は、ゲーム内「残像図鑑」のスクショ左側リスト（未選択の行）から切り出せる

## 期の規則（2026-10-07 確認）
- 新しい挑戦段階（期）は **Ver 配信日の1週間後 05:00 に開始**し、次 Ver 配信日 04:59 に終了する（例: Ver3.6 配信 8/20 → S2-2 は 8/27〜9/30、Ver3.7 配信 9/30 → S2-3 は 10/7〜11/12 見込み）。期の開始を Ver 配信日と同一視しない
- 攻略サイトの反映は遅い（期開始後も数日〜数週間未掲載のことがある）。ユーザーがゲーム内画面（敵・危機対応/進化・増幅回路・クライシス担当）を提供してくれれば、それを一次情報として data.json に入れてよい（verified:false のまま、note に「ゲーム内画面より」と記す）
- **日本語サイトより Game8 英語版（Endstate Matrix: Stage Guides https://game8.co/games/Wuthering-Waves/archives/572519 / Reset and Buffs …/572518）が早い**（2026-11-22: Ver3.8 の敵・期間は英語版にだけ載っていた）。WebFetch は 402 になるので Claude in Chrome で開いて読む。英語名→日本語名は要照合（Feilian Beringal=飛廉の大猿, Sigillum=シギルム, Crownless=無冠者, Tune Break=協和破壊, Unison Response=同奏レスポンス, Glacio Chafe=結霜効果）
- 2回出撃可（twice）の常連ヒーラー枠は ヴェリーナ・ショアキーパー・白芷・卜霊・穂穂・**モーニエ**（S2-1〜S2-3 で毎期）＋ **リリー**（Ver3.8 実装のサポーター、S2-4〜。2026-11-14 ユーザー確認）。これに当期のクライシス担当を加える
