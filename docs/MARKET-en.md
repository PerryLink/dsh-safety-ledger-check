# Safety Ledger Check (dsh-safety-ledger-check)

An offline, read-only DeepSeek Harness plugin for construction safety officers, document controllers, and supervisors. It reads a flat JSON or YAML safety training and qualification ledger (one worker event per row), applies 10 versioned rules (`2026.1`) covering 24/32-hour training minimums, three-tier safety education, four training archive elements, special-operation certificate numbers and validity windows, and six-month probation periods, and returns Markdown findings plus structured JSON with verbatim clause citations.

> **Regulatory Effective-Date & Boundary Notice**: Audits the **ledger**, not the worksite. Cites SAWS Decree No. 3 and MOHURD Decree No. 60 (promulgated 2025-12-17, **effective 2026-06-01**, repealing Document No. 75 [2008]). Does not verify certificate authenticity online, does not bundle the official trade catalog, and covers only 1 of 10 construction safety ledgers. `SL-009` (certificate trade vs. actual trade) is intentionally `notImplemented` to avoid false negatives from fuzzy matching.

## 30-Second Quick Start

```sh
dsh plugin --profile <name> add dsh-safety-ledger-check
```

Send this prompt right after install:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/SL-001-unsafe.yaml`. Expected output: `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0`, `skipped: 0`.

## Core Capabilities

- **10 versioned rules (`2026.1`)**: Checks 24/32-hour pre-job/management training, three-tier education, training archive elements, certificate numbers, validity windows, six-month probation, and template placeholders.
- **Evidence-bound severity ceilings**: `direct` rules may emit `error`; `derived-from-principle` (`SL-005`) caps at `warn`; `institutional-configuration` (`SL-011`) caps at `info`.
- **Offline read-only**: `network: false`, `writes: []`; all 5 optional config keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) are documented in [docs/configuration.md](configuration.md).
