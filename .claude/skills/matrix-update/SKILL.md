---
name: matrix-update
description: 鳴潮「終焉マトリクス編成板」のマスタ（data.json）を最新化する。新キャラ・当期/次期の敵・クライシス担当・2回出撃可・開催日を調べて data.json を更新し、build して main に push（GitHub Pages に自動反映）。クラウドの定期タスク（木・日 21:00 JST）と、PC で「編成板を最新にして」と言われたときに使う。
---

# 終焉マトリクス編成板のマスタ更新

公開ページ: https://sekiguchi-sechi.github.io/wuwa-matrix/ 。回答は日本語・簡潔に。**バージョン切替（新期の開始）を見逃さないことが最重要。**
先にリポジトリ直下の `CLAUDE.md` を読む（data.json の構造・期の規則・英語名の対応）。マスタの正本は `data.json`、公開は main への push で自動。
cwd はリポジトリ直下。2026-12-12 に PC のスケジュールタスクからクラウドの定期タスクへ移した（PC が起動していなくても動く）。

## Web の読み方
- WebFetch で開くのは wikiwiki.jp と game8.jp / game8.co。他サイトは WebSearch の検索結果に出る範囲だけ参考にし、確定できなければ「要確認」にする。
- 取得できないサイトは飛ばす（止まらない）。Game8 英語版が WebFetch で 402 になるときは、検索結果の抜粋だけ使う。

## 手順
1. `git pull --ff-only` してから data.json を読む。
2. Web で最新情報を調べる:
   - キャラ一覧: https://wikiwiki.jp/w-w/%E5%85%B1%E9%B3%B4%E8%80%85%E4%B8%80%E8%A6%A7 と https://game8.jp/meicho/608916 。新規実装キャラ、未実装→実装済み（upcoming を外す）、次バージョンの発表済みキャラ（upcoming:true で追加）。
   - 終焉マトリクス: https://wikiwiki.jp/w-w/%E7%B5%82%E7%84%89%E3%83%9E%E3%83%88%E3%83%AA%E3%82%AF%E3%82%B9 と https://game8.jp/meicho/750886 、英語版 https://game8.co/games/Wuthering-Waves/archives/572519 。当期と（判明していれば）次期の 開催期間（開始/終了日）・敵（名前/属性/危機対応・危機進化の本文をラウンド別）・クライシス担当・2回出撃可キャラ・増幅回路。
   - 鳴潮の新バージョン配信日と、終焉マトリクスの新期開始日（CLAUDE.md「期の規則」: Ver 配信日の1週間後 05:00 開始）。
3. 差分がある場合だけ data.json を編集する:
   - 既存の id・icon・aliases・並び順は保持。新キャラの id は既存最大+1 の3桁ゼロ埋め。updatedAt は当日（日本時間）YYYY-MM-DD、source に出典URL。
   - 新しい期は id "s2-N"/label "S2-N" の規則で periods の先頭に追加し verified:false。既存期の内容を書き換えたときも verified:false。start/end は必ず埋める（end は次期開始日の前日、不明なら ""）。defaultPeriod は今日（日本時間）が含まれる期の id。
   - S3（Ver4.0〜4.4）の期は id "s3-N"/label "S3-N"。特殊回路「演算力支援」の `support` を前期から引き継ぐ（効果値の変更だけ確認）。恒常★5を追加するときは `standard:true` を付ける。
   - twice には常連ヒーラー枠（CLAUDE.md 参照）とその期のクライシス担当を両方入れる。crisis は担当のみ。
   - 不明な項目は推測で埋めず、note に「要確認: …」と書く。
4. 新キャラのアイコン: 出典ページ（wikiwiki の共鳴者一覧の表が確実）のアイコン画像URLが取れたら `python tools/wuwa_icon.py <id> <画像URL>` で assets/img/c_<id>.webp に保存し、Read で画像を目視確認してから icon を "img/c_<id>.webp" にする。取れない・ダウンロードできない（クラウドのネットワーク制限など）ときは "" のまま「アイコン未登録」と報告。Pillow が無ければ `pip install pillow`。
5. `python build.py`（検証エラーが出たら直す）→ `git add -A` → `git commit -m "data: <変更概要>"` → **main へ push**。作業ブランチで動いている場合も、最後は main に取り込んで main を push する（main に入らないと公開されない）。
6. 差分がなければ何もコミットせず「変更なし」と報告する。書き込んだ場合は、追加/変更したキャラ名・期間名・アイコン登録の有無・コミットハッシュを箇条書きで報告する。

制約: data.json と assets/img/ 以外（src/・template・build.py・tools/）は変更しない。docs/ は build.py の生成物なので手で編集しない。秘密情報はコミットしない。
