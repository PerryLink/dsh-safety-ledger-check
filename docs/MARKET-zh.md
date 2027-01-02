# 安全资格台账核对（dsh-safety-ledger-check）

面向施工安全员、资料员与监理人员的纯本地只读 DeepSeek Harness 插件。读取扁平 JSON 或 YAML 安全教育与资格台账（一人一事件一行），按随包 10 条版本化规则逐行核对岗前学时（24/32 学时）、三级教育、培训档案四要素、特种作业证书编号与有效期以及首次取证六个月实习期，输出带规则号、行号、字段与逐字依据条款的 Markdown 差异清单与结构化 JSON。

> **法规时效与核对边界声明**：本插件核对的是**台账**，不是现场；空白格仅代表「台账未记录」，不代表「现场未发生」。规则库引用《生产经营单位安全培训规定》（原安监总局令第 3 号）与《建筑施工特种作业人员管理规定》（住建部令第 60 号，2025-12-17 公布、**2026-06-01 施行**并废止建质〔2008〕75 号）。不访问监管平台验证证书真伪，不内嵌特种作业工种目录，十本台账中仅覆盖「安全教育与资格台账」一本；`SL-009`（证载工种与实际工种一致）刻意列为 `notImplemented` 避免近似匹配导致高危假阴性。

## 30 秒试跑

```sh
dsh plugin --profile <name> add dsh-safety-ledger-check
```

装完后直接发送：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

自带样例：`samples/quickstart/input/SL-001-unsafe.yaml`，预期返回 `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` 与 `skipped: 0`。

## 核心能力

- **10 条版本化规则（`2026.1`）**：覆盖新上岗 24 学时、负责人/安管人员 32 学时、三级教育、培训档案四要素、特种作业证书编号、有效期与 6 个月实习期。
- **证据等级绑定严重级**：`direct` 条款可到 `error`；`derived-from-principle`（如 `SL-005`）封顶 `warn`；`institutional-configuration`（如 `SL-011`）封顶 `info`。
- **高危规则宁缺勿误**：`SL-009` 显式列为 `notImplemented`，留给人工核对。
- **纯本地只读与逐字引文门禁**：`network: false`、`writes: []`，全部 5 个可选配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）详见 [docs/configuration.md](configuration.md)。
