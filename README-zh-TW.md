# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-safety-ledger-check` 是面向施工安全員、資料員與監理人員的 DeepSeek Harness 安全資格台帳核對外掛。它讀取一份扁平 JSON 或 YAML 台帳（一人一事件一列），按隨附的 10 條版本化規則逐列核對崗前學時、三級教育、培訓檔案四要素、特種作業證書編號與有效期以及六個月實習期，輸出帶規則號、列號、欄位與逐字依據條款的 Markdown 差異清單與結構化結果。

![dsh-safety-ledger-check 工具結果卡片](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **法規時效與核對邊界聲明**：本外掛核對的是**台帳**，不是現場；空白格僅代表「台帳未記錄」，不代表「現場未發生」。規則庫引用原安監總局令第 3 號與住建部令第 60 號（2025-12-17 公布、**2026-06-01 施行**並廢止建質〔2008〕75 號；核對 2026-06-01 之前的歷史台帳請換用舊規則庫）。不存取全國監管平台驗證證書真偽，不內嵌特種作業工種目錄，十本台帳中僅涵蓋「安全教育與資格台帳」一本；`SL-009` 刻意列在 `notImplemented` 中。結論留給審核人。

## 快速上手

1. 安裝外掛：

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. 在 profile 中啟用（使用預設隨附規則庫 `rules/safety-ledger-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. 驗證安裝並執行隨附範例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   隨附範例（`samples/quickstart/input/SL-001-unsafe.yaml`）會回傳 `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` 與 `skipped: 0`。

![dsh-safety-ledger-check 快速範例執行結果](docs/assets/quickstart.png)

移除命令：`dsh plugin --profile <name> remove dsh-safety-ledger-check`。

## 核心能力

- **10 條版本化規則（`2026.1`）**：涵蓋新上崗 24 學時、負責人/安管人員 32 學時、三級教育、培訓檔案四要素、特種作業證書編號、有效期、首次取證 6 個月實習期與範本佔位符。
- **嚴重級嚴格綁定證據等級**：`direct` 條款可到 `error`；`derived-from-principle` 封頂 `warn`（`SL-005`）；`institutional-configuration` 封頂 `info`（`SL-011`）。
- **高危規則寧缺勿誤**：`SL-009` 顯式列為 `notImplemented`，避免近似比對導致高危假陰性。
- **逐字引文門禁**：所有引文收錄於 `rules/evidence/clauses.md`，由 `pnpm run check:citations` 持續校驗。
- **未執行項透明揭露**：缺欄、停用或未選中規則全部進入 `skipped`。

## 工作原理

![dsh-safety-ledger-check 核對流程圖](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` 讀取 JSON/YAML 台帳並在記憶體中透過 `src/model.ts` 欄位別名映射表正規化欄位，套用 `rules/safety-ledger-check.yaml` 逐列比對後，經措辭守衛輸出 Markdown 報告與結構化 `reportJson`，全程不修改原件。

## 命令、工具與介面

僅註冊 1 個唯讀工具，不新增斜線命令或 Web 路由：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `safety_ledger_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 核對安全教育與資格台帳並輸出分級差異清單與結構化 JSON |

## 配置

預設即可使用，可在 `cordis.yml` 中按需覆蓋 5 個設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: 按本機構 2026 版歸檔細則執行
        timeoutMs: 180000
```

完整設定鍵、台帳列別名與規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，詳見 [PRIVACY.md](PRIVACY.md) 與 [SECURITY.md](SECURITY.md)。
- **只核台帳自洽，不核現場事實**：不驗證證書真偽、不評估培訓大綱品質、不內嵌工種目錄。
- **覆蓋範圍明確**：十本施工安全台帳中僅涵蓋「安全教育與資格台帳」。
- **規則時效邊界**：60 號令於 2026-06-01 施行；核對歷史台帳應切換至歷史規則庫。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生依賴 |

## 擴充與進階

- **依歷史或地方細則切換規則庫**：透過 `rulesFile` 指定自訂 YAML 規則檔，無須修改 TypeScript 程式碼。
- **單次定向覆核**：傳入 `only: ["SL-001"]` 等規則 ID 清單。

## FAQ

**空結果是不是說明台帳完全合規？**
不是。需同時查看 `skipped` 陣列，且空白格僅代表台帳未記錄。

**為什麼不檢查證書工種與實際工種是否一致（`SL-009`）？**
近似比對易把相近工種誤判為一致導致高危假陰性，因此刻意列為 `notImplemented` 留給人工核對。

**為什麼 `SL-005`（三級教育）最高只報 `warn`？**
原安監總局令第 3 號第十二條原文限定加工製造業，建築業三級教育屬 `derived-from-principle`，嚴重級封頂 `warn`。

## 生態與互操作

僅注入 `tools` 服務並註冊 `safety_ledger_check`，可與 `dsh-safety-brief-check` 等外掛組合使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本專案基於 [Apache License 2.0](LICENSE) 開源。
