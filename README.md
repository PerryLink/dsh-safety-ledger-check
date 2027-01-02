# dsh-safety-ledger-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,773**（2026-10-23 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-safety-ledger-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-safety-ledger-check` 是面向施工安全员、资料员与监理人员的 DeepSeek Harness 安全资格台账核对插件。它读取一份扁平 JSON 或 YAML 台账（一人一事件一行），按随包的 10 条版本化规则逐行核对岗前学时、三级教育、培训档案四要素、特种作业证书编号与有效期以及六个月实习期，输出带规则号、行号、字段与逐字依据条款的 Markdown 差异清单与结构化结果。

![dsh-safety-ledger-check 工具结果卡片](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **法规时效与核对边界声明**：本插件核对的是**台账**，不是现场；空白格仅代表「台账未记录」，不代表「现场未发生」。规则库引用《生产经营单位安全培训规定》（原安监总局令第 3 号）与《建筑施工特种作业人员管理规定》（住建部令第 60 号，2025-12-17 公布、**2026-06-01 施行**并废止建质〔2008〕75 号；核对 2026-06-01 之前的历史台账请换用旧规则库）。本插件不访问全国工程质量安全监管信息平台验证证书真伪，不内嵌特种作业工种目录，十本施工安全台账中仅覆盖「安全教育与资格台账」一本；`SL-009`（证载工种与实际工种一致）因引擎无精确文本相等检查、近似比对易产生高危假阴性，刻意列在 `notImplemented` 中。结论留给审核人。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. 在 profile 中启用（使用默认随包规则库 `rules/safety-ledger-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   自带样例（`samples/quickstart/input/SL-001-unsafe.yaml`，岗前 16 学时低于 24 学时）会返回 `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` 与 `skipped: 0`。

   **首跑对话示例**：*「用 `safety_ledger_check` 核验 `samples/quickstart/input/SL-001-unsafe.yaml`，列出岗前培训学时或特种作业资格记录不合规的条目。」*

![dsh-safety-ledger-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-safety-ledger-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **10 条版本化规则一包带走**：`rules/safety-ledger-check.yaml`（版本 `2026.1`）覆盖新上岗 24 学时、负责人/安管人员 32 学时、三级教育、培训档案四要素、特种作业证书编号、有效期（`有效期至 − 作业日期 ≥ 1 天`）、首次取证 6 个月实习期与模板占位符。
- **严重级严格绑定证据等级**：`direct` 条款可到 `error`；`derived-from-principle` 封顶 `warn`（如 `SL-005`）；`institutional-configuration` 封顶 `info`（如 `SL-011`），由自动化测试锁定。
- **高危规则宁缺勿误**：60 号令第二十条对应的 `SL-009`（按证载工种作业）在规则库中显式列为 `notImplemented`，避免近似匹配把「塔式起重机司机」与「塔式起重机信号工」混为一谈。
- **逐字引文门禁**：所有引文逐字取自中国政府网并收录于 `rules/evidence/clauses.md`，由 `pnpm run check:citations` 持续校验。
- **未执行项透明披露**：材料缺列、规则被停用或未选中时全部进入 `skipped` 并写明原因，不静默通过。

## 工作原理

![dsh-safety-ledger-check 核对流程图](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` 读取 JSON 或 YAML 台账并在内存中按 `src/model.ts` 列别名映射表归一化字段，随后套用 `rules/safety-ledger-check.yaml` 逐行比对数值、存在性、日期差与占位符，经措辞守卫（`src/shared/wording.ts`）输出 Markdown 报告与结构化 `reportJson`，全程不修改输入原件。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `safety_ledger_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 核对安全教育与资格台账并输出分级差异清单与结构化 JSON |

## 配置

默认即可使用，可在 `cordis.yml` 中按需覆盖 5 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: 按本机构 2026 版归档细则执行
        timeoutMs: 180000
```

完整的配置键、台账列别名与规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不改写台账原件，不另存数据副本（详见 [PRIVACY.md](PRIVACY.md) 与 [SECURITY.md](SECURITY.md)）。
- **只核台账自洽，不核现场事实**：不判断培训内容是否覆盖大纲，不验证特种作业证书真伪，也不内嵌特种作业工种目录。
- **覆盖范围明确**：十本施工安全台账中仅覆盖「安全教育与资格台账」，其余九本在规则库 `ledger.notCovered` 中逐本列出。
- **规则时效边界**：60 号令于 2026-06-01 施行；核对历史台账应切换至对应历史规则库。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.28.5` |
| 运行环境 | 全平台纯 ESM，无原生依赖 |

## 扩展与进阶

- **按历史或地方细则切换规则库**：维护自定义 YAML 规则文件并通过配置项或调用参数 `rulesFile` 指定路径，无需修改 TypeScript 代码。
- **单次定向复核**：调用工具时传入 `only: ["SL-001"]` 等规则 ID 列表，仅针对指定条款复查。

## FAQ

**空结果是不是说明台账完全合规？**
不是。空结果仅表示已执行的规则未发现字面差异；需同时查看 `skipped` 数组确认是否有因缺列或停用未执行的规则，且空白格仅代表台账未记录，不代表现场未发生。

**为什么不检查证书工种与实际工种是否一致（`SL-009`）？**
60 号令第二十条把证载工种与实际工种不一致视同无证上岗。当前引擎缺乏精确文本相等比较，近似比对会把相近工种误判为一致导致高危假阴性，因此刻意列为 `notImplemented` 留给人工核对。

**为什么 `SL-005`（三级教育）最高只报 `warn`？**
原安监总局令第 3 号第十二条原文限定「加工、制造业等生产单位」，建筑业三级教育来自行业及地方细则，按引用纪律标为 `derived-from-principle`，严重级封顶 `warn`。

## 生态与互操作

`dsh-safety-ledger-check` 仅注入 `tools` 服务并注册单一工具 `safety_ledger_check`，不占用服务键、客户端 slot 或事件监听，可与 `dsh-safety-brief-check` 等施工安全核对插件组合使用。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
