# Changelog

## [Unreleased]

## [0.1.19] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.18] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.17] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.16] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.15] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.14] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.13] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.12] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.1.11] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `safety_ledger_check` output on `samples/quickstart/input/SL-001-unsafe.yaml` (1 error · 0 warnings · 0 references; SL-001 trainingHours 16 below the configured minimum of 24, cited to Article 13 of the Work Safety Training Provisions). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.1.11. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.1.10] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.9] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.6] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.5] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.4] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## 0.1.0

First release. Ten rules over one safety-qualification ledger.

- Follows 住建部令第60号 (published 2025-12-17, **in force 2026-06-01**), which
  repealed 建质〔2008〕75号 in its 第四十五条. Rules quoting 75号 are stale; the pack
  quotes none of them.
- One rule is deliberately capped at `warn`: 令第3号 第十二条 names 「加工、制造业等
  生产单位」 and does not name construction enterprises, so the three-level induction
  is quoted as it stands and marked `derived-from-principle` rather than given a
  fabricated construction citation.
- **One rule is deliberately not implemented.** 60号令第二十条 makes 证书工种 ≠ 实际工种
  equivalent to working without a certificate (up to ¥100,000). The engine has no
  exact text-equality kind, and the nearest one compares bigrams — it would score
  「塔式起重机司机」 and 「塔式起重机信号工」 as the same trade. A false negative on a
  rule of that weight is worse than not running it, so SL-009 is listed under
  `notImplemented` with the reason, in the pack and in the report.
- Nine of the ten ledgers are listed as not covered, by name.
- 33 tests.
