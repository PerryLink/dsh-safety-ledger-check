# dsh-safety-ledger-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **4,773** (2026-10-23 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-safety-ledger-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-safety-ledger-check` is a DeepSeek Harness plugin for construction safety officers, document controllers, and supervisors to audit worker safety training and qualification ledgers. It reads a flat JSON or YAML ledger (one worker event per row), applies 10 versioned rules covering pre-job training hours, three-tier safety education, training record elements, special-operation certificate numbers and validity windows, and six-month probation periods, and returns a Markdown findings report plus structured JSON with exact row, field, and verbatim clause citations.

![dsh-safety-ledger-check tool result card](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Regulatory Effective-Date & Boundary Notice**: This plugin audits the **ledger**, not the worksite; blank cells indicate missing records rather than missing events. The bundled ruleset cites SAWS Decree No. 3 and MOHURD Decree No. 60 (promulgated 2025-12-17, **effective 2026-06-01**, repealing Document No. 75 [2008]; use a legacy ruleset for pre-2026-06-01 ledgers). It does not query national registries to verify certificate authenticity, does not bundle the official special-operation trade catalog, and covers only 1 of the 10 construction safety ledgers. `SL-009` (certificate trade vs. actual trade) is intentionally marked `notImplemented` because fuzzy similarity risks dangerous false negatives between distinct crane roles. Final judgment remains with human reviewers.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Enable it in your profile (defaults to `rules/safety-ledger-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Running the sample (`samples/quickstart/input/SL-001-unsafe.yaml`, 16 hours vs. 24-hour minimum) outputs `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` and `skipped: 0`.

   **First-run chat prompt:** *"Run `safety_ledger_check` on `samples/quickstart/input/SL-001-unsafe.yaml` to flag insufficient training hours or missing qualification records."*

![dsh-safety-ledger-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Core Capabilities

- **10 bundled versioned rules**: `rules/safety-ledger-check.yaml` (version `2026.1`) checks 24-hour pre-job training, 32-hour management training, three-tier education, four training archive elements, special-operation certificate numbers, validity windows (`dateGap >= 1 day`), six-month probation, and template placeholders.
- **Evidence-bound severity ceilings**: `direct` statutory rules may emit `error`; `derived-from-principle` rules cap at `warn` (`SL-005`); `institutional-configuration` rules cap at `info` (`SL-011`), enforced by tests.
- **Explicit safety omission (`SL-009`)**: Listed under `notImplemented` to avoid false negatives from fuzzy trade matching on a high-penalty requirement.
- **Verbatim citation gate**: Clauses are verified verbatim in `rules/evidence/clauses.md` and enforced by `pnpm run check:citations`.
- **Explicit skip reporting**: Missing columns, disabled rules, or unselected rules appear in `skipped` with explicit reasons instead of passing silently.

## How It Works

![dsh-safety-ledger-check flow diagram](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` parses JSON or YAML ledgers in memory, normalizes column aliases via `src/model.ts`, evaluates `rules/safety-ledger-check.yaml` against numeric, presence, date-gap, and placeholder checks, and renders a wording-guarded Markdown report plus structured `reportJson` without altering the source file.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits a safety training & qualification ledger and returns findings, skipped rules, and structured JSON |

## Configuration

Works out of the box with 5 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Using 2026 internal archiving policy
        timeoutMs: 180000
```

See [docs/configuration.md](docs/configuration.md) for full configuration keys, ledger columns, and rule details.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never makes network requests, invokes external models, or modifies source ledgers (see [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md)).
- **Ledger-only scope**: Does not verify certificate authenticity against national platforms, does not evaluate training syllabus quality, and does not embed the special-operation trade catalog.
- **Single-ledger coverage**: Covers only the safety training and qualification ledger; the other 9 construction safety ledgers are listed under `ledger.notCovered`.
- **Effective-date boundary**: Decree No. 60 takes effect 2026-06-01; switch `rulesFile` when auditing older historical ledgers.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Package manager | `pnpm@11.28.5` |
| Runtime | Cross-platform pure ESM, zero native bindings |

## Extensions & Advanced Usage

- **Swap rulesets for legacy or local policies**: Point `rulesFile` to a custom YAML ruleset in config or per tool call without modifying TypeScript code.
- **Targeted re-checks**: Pass `only: ["SL-001"]` to re-run specific rules after updating the ledger.

## FAQ

**Does an empty issue list mean the ledger is compliant?**
No. Check `skipped` for rules that could not run due to missing columns or configuration, and remember blank cells only show missing ledger entries.

**Why is trade matching (`SL-009`) intentionally unimplemented?**
Decree No. 60 Article 20 treats working outside the certified trade as unlicensed work. Without exact trade-equality matching, fuzzy similarity could equate distinct crane roles and create dangerous false negatives.

**Why does `SL-005` (three-tier education) cap at `warn`?**
SAWS Decree No. 3 Article 12 explicitly names processing and manufacturing enterprises; construction-sector three-tier rules come from industry/local provisions, so `SL-005` is classified as `derived-from-principle` and capped at `warn`.

## Ecosystem & Interoperability

`dsh-safety-ledger-check` injects only `tools`, registers a single tool (`safety_ledger_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SL-001-unsafe.yaml`)*

Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
