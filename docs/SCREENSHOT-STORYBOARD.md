# dsh-safety-ledger-check 截图分镜（Screenshot Storyboard）

用于维护 DSH Desktop 市场展示素材与回归校验，所有截图均基于脱敏样例 `samples/quickstart/input/SL-001-unsafe.yaml`。

## 镜头 1：工具结果卡总览（现有主图）

- **素材路径**：`docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png`
- **展示重点**：`safety_ledger_check` 输出的 `1 issue(s) — error 1, warn 0, info 0`、规则号、行号与逐字条款依据。

## 镜头 2：核对流程示意

- **素材路径**：`docs/assets/dsh-safety-ledger-check-flow-v5-light.svg`
- **展示重点**：扁平 JSON/YAML 台账 → `src/model.ts` 别名归一 → 10 条规则评估 → 措辞守卫与 Markdown / `reportJson` 只读输出。

## 镜头 3：快速上手演示（Quickstart）

- **素材路径**：`docs/assets/quickstart.png`
- **触发提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **脱敏要求**：仅使用随包脱敏样例，不含真实工人姓名、身份证号或真实特种作业证书编号，保持住建部 60 号令 2026-06-01 施行口径与 `SL-009` `notImplemented` 边界一致。
