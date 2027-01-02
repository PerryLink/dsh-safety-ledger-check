# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-safety-ledger-check` は建設安全担当者・資料担当者・監理者向けの DeepSeek Harness 安全資格台帳監査プラグインです。フラットな JSON または YAML 台帳（1 行 1 件）を読み込み、同梱の 10 ルールで着任前研修時間（24/32 時間）、三級安全教育、研修記録 4 要素、特殊作業資格証番号・有効期限、6 か月実習期間を行単位で検証し、条文引用付き Markdown レポートと構造化 JSON を返します。

![dsh-safety-ledger-check ツール結果カード](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **法令施行日と境界声明**：本プラグインが監査するのは**台帳**であり現場事実ではありません。同梱ルールは旧安監総局令第 3 号および住建部令第 60 号（2025-12-17 公布、**2026-06-01 施行**、建質〔2008〕75 号廃止）を引用します（2026-06-01 以前の台帳には旧ルールを使用してください）。国の監管プラットフォームでの真偽照会や工種マスタ同梱は行わず、10 冊の安全台帳のうち「安全教育・資格台帳」のみ対象です。`SL-009`（資格職種と実作業職種の一致）は曖昧照合による重大な見逃しを防ぐため意図的に `notImplemented` としています。

## クイックスタート

1. プラグインをインストールします：

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. profile で有効化します：

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. インストールを確認し同梱サンプルを実行します：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   同梱サンプル（`samples/quickstart/input/SL-001-unsafe.yaml`）は `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0`、`skipped: 0` を返します。

![dsh-safety-ledger-check クイックスタート結果](docs/assets/quickstart.png)

アンインストール：`dsh plugin --profile <name> remove dsh-safety-ledger-check`。

## 主な機能

- **10 本のバージョン管理ルール（`2026.1`）**：新任 24 時間、責任者・安全管理者 32 時間、三級教育、研修アーカイブ 4 要素、特殊作業資格証番号、有効期限、6 か月実習期間、テンプレートプレースホルダーを網羅。
- **根拠レベル連動の重大度上限**：`direct` は `error` 可、`derived-from-principle`（`SL-005`）は `warn` 上限、`institutional-configuration`（`SL-011`）は `info` 上限。
- **安全上の明示的未実装（`SL-009`）**：近似照合の誤判定を避けるため `notImplemented` に明示。
- **逐字引用ゲート**：`rules/evidence/clauses.md` を `pnpm run check:citations` で継続検証。
- **透明なスキップ報告**：列欠落や無効ルールは `skipped` に記録。

## 動作の仕組み

![dsh-safety-ledger-check 検証フロー図](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` は JSON/YAML 台帳をメモリで読み込み、`src/model.ts` で列名を正規化した後、`rules/safety-ledger-check.yaml` を評価して Markdown と `reportJson` を読み取り専用で返します。

## コマンド・ツール・UI

読み取り専用ツール 1 つのみを登録し、スラッシュコマンドや Web ルートは追加しません：

| ツール名 | パラメータ | 説明 |
|---|---|---|
| `safety_ledger_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | 安全教育・資格台帳を監査し、差異リストと構造化 JSON を出力 |

## 設定

そのまま利用可能で、`cordis.yml` で 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を上書きできます：

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: 2026 年社内アーカイブ細則に基づく運用
        timeoutMs: 180000
```

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン読み取り専用**：`network: false`、`writes: []`、`external: []`（[PRIVACY.md](PRIVACY.md)・[SECURITY.md](SECURITY.md) 参照）。
- **台帳整合性のみ**：資格証の真偽照会やカリキュラム品質評価は行いません。
- **単一台帳対象**：10 冊のうち安全教育・資格台帳のみ対象です。
- **施行日境界**：第 60 号令は 2026-06-01 施行のため過去台帳は `rulesFile` を切り替えてください。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| 実行環境 | クロスプラットフォーム純 ESM |

## 拡張と応用

- **過去・地域ルールへの切替**：`rulesFile` にカスタム YAML を指定して差し替え可能。
- **ピンポイント再検査**：`only: ["SL-001"]` で特定ルールのみ実行可能。

## FAQ

**指摘 0 件なら完全適合ですか？**
いいえ。`skipped` 配列を確認し、空白セルは「台帳未記録」のみを意味する点に留意してください。

**なぜ `SL-009`（職種一致）は未実装なのですか？**
曖昧照合では異なるクレーン職種を同一視する危険があるため、意図的に `notImplemented` とし人手確認に委ねています。

**なぜ `SL-005`（三級教育）の上限は `warn` なのですか？**
第 3 号令第 12 条の原文対象は加工・製造業であり、建設業向けは `derived-from-principle` として `warn` 上限としています。

## エコシステムと相互運用

`tools` に `safety_ledger_check` のみ登録し、`dsh-safety-brief-check` 等と連携可能です。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) ライセンスで公開されています。
