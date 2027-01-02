# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-safety-ledger-check` é um plugin DeepSeek Harness para técnicos de segurança, controladores de documentos e fiscais de obra auditarem registros de treinamento e qualificação de segurança. Lê um registro plano em JSON ou YAML (um evento por trabalhador/linha), aplica 10 regras versionadas (`2026.1`) sobre carga horária (24/32 h), educação em três níveis, quatro elementos de arquivo, certificados de operação especial, validade e estágio de 6 meses, retornando relatório Markdown e JSON com citações literais.

![Cartão de resultado dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Aviso de vigência normativa e limites**: Audita o **registro**, não o canteiro. Cita o Decreto SAWS n.º 3 e o Decreto MOHURD n.º 60 (promulgado em 2025-12-17, **em vigor em 2026-06-01**, revogando o Doc. 75 [2008]; use regras legadas para registros anteriores a 2026-06-01). Não consulta plataformas nacionais de autenticidade, não embute catálogo oficial de ofícios e cobre apenas 1 dos 10 livros de segurança. `SL-009` (ofício do certificado vs. real) é mantida como `notImplemented` para evitar falsos negativos por correspondência aproximada.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Ative-o no profile:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Verifique a instalação e execute a amostra incluída:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   A amostra (`samples/quickstart/input/SL-001-unsafe.yaml`) retorna `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` e `skipped: 0`.

![Saída quickstart dsh-safety-ledger-check](docs/assets/quickstart.png)

Desinstalação: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Principais recursos

- **10 regras versionadas (`2026.1`)**: Treinamento de 24/32 h, educação em três níveis, quatro elementos documentais, certificados, validade, estágio de 6 meses e placeholders.
- **Severidade vinculada à evidência**: `direct` até `error`; `derived-from-principle` (`SL-005`) até `warn`; `institutional-configuration` (`SL-011`) até `info`.
- **Omissão explícita por segurança (`SL-009`)**: Listada em `notImplemented` para evitar falsos negativos.
- **Guarda de citações literais**: Cláusulas verificadas em `rules/evidence/clauses.md` via `pnpm run check:citations`.
- **Pulos transparentes**: Colunas ausentes ou regras desativadas entram em `skipped`.

## Como funciona

![Fluxograma dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` lê o registro JSON/YAML em memória, normaliza colunas via `src/model.ts`, aplica `rules/safety-ledger-check.yaml` e retorna Markdown e `reportJson` sem alterar o arquivo de origem.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura, sem comandos slash ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita registro de treinamento e qualificação de segurança e retorna achados e JSON |

## Configuração

Funciona de imediato; no `cordis.yml` aceita 5 chaves opcionais (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Conforme política interna de arquivamento 2026
        timeoutMs: 180000
```

Detalhes em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []` (ver [PRIVACY.md](PRIVACY.md) e [SECURITY.md](SECURITY.md)).
- **Escopo apenas de registro**: Não verifica autenticidade online nem qualidade do conteúdo de treinamento.
- **Cobertura de um livro**: Apenas o registro de educação e qualificação de segurança.
- **Data de vigência**: Decreto 60 entra em vigor em 2026-06-01; troque `rulesFile` para registros antigos.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Ambiente | ESM puro multiplataforma |

## Extensões e uso avançado

- **Regras legadas ou locais**: Informe um YAML customizado em `rulesFile` sem alterar TypeScript.
- **Verificação direcionada**: Passe `only: ["SL-001"]`.

## FAQ

**Lista vazia significa conformidade total?**
Não. Verifique `skipped` e lembre que células vazias indicam apenas ausência no registro.

**Por que `SL-009` está em `notImplemented`?**
Correspondência aproximada poderia confundir funções distintas de guindaste e gerar falsos negativos graves.

**Por que `SL-005` tem teto `warn`?**
O art. 12 do Decreto 3 cita manufatura; na construção civil é `derived-from-principle`, limitado a `warn`.

## Ecossistema e interoperabilidade

Registra apenas `safety_ledger_check` em `tools` e combina com `dsh-safety-brief-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).
