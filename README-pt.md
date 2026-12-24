# dsh-safety-ledger-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,773** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-safety-ledger-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-safety-ledger-check` é um plugin do DeepSeek Harness para técnicos de segurança em obras, controladores documentais e supervisores que auditam registros de treinamento e qualificação de segurança de trabalhadores. Ele lê um registro plano JSON ou YAML (um evento por linha), aplica 10 regras versionadas sobre horas de treinamento pré-serviço, educação de segurança em três níveis, elementos de arquivo, números e validades de certificados de operações especiais e períodos de experiência de seis meses, retornando um relatório Markdown e JSON estruturado com citações exatas de linha, campo e cláusula literal.

![dsh-safety-ledger-check tool result card](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Aviso de vigência normativa e limites**: Este plugin audita o **registro**, não o canteiro; células em branco indicam registros ausentes e não eventos ausentes. O conjunto incluído cita o Decreto SAWS n.º 3 e o Decreto MOHURD n.º 60 (promulgado em 2025-12-17, **vigente em 2026-06-01**, revogando o Documento n.º 75 [2008]; use um conjunto legado para registros anteriores a 2026-06-01). Não consulta registros nacionais para verificar autenticidade, não inclui o catálogo oficial de funções especiais e cobre apenas 1 dos 10 registros de segurança da construção. `SL-009` (função do certificado vs. função real) é intencionalmente marcada como `notImplemented` para evitar falsos negativos perigosos por correspondência difusa.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Ative-o no seu perfil (usa por padrão `rules/safety-ledger-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Verifique a instalação e execute a amostra incluída:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   A execução da amostra (`samples/quickstart/input/SL-001-unsafe.yaml`, 16 horas vs. mínimo de 24 horas) gera `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` e `skipped: 0`.

![dsh-safety-ledger-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Recursos principais

- **10 regras versionadas incluídas**: `rules/safety-ledger-check.yaml` (versão `2026.1`) verifica 24 h pré-serviço, 32 h de gestão, educação em três níveis, quatro elementos de arquivo, números de certificado de operação especial, validades (`dateGap >= 1 day`), experiência de seis meses e marcadores de modelo.
- **Tetos de severidade vinculados à evidência**: Regras legais `direct` podem emitir `error`; `derived-from-principle` limita-se a `warn` (`SL-005`); `institutional-configuration` limita-se a `info` (`SL-011`), garantido por testes.
- **Omissão explícita por segurança (`SL-009`)**: Listada em `notImplemented` para evitar falsos negativos de correspondência difusa em um requisito de alta penalidade.
- **Controle de citações literais**: As cláusulas são verificadas literalmente em `rules/evidence/clauses.md` via `pnpm run check:citations`.
- **Relatório explícito de omissões**: Colunas ausentes, regras desativadas ou não selecionadas aparecem em `skipped` com motivos explícitos.

## Como funciona

![dsh-safety-ledger-check flow diagram](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` analisa registros JSON ou YAML em memória, normaliza aliases de colunas via `src/model.ts`, avalia `rules/safety-ledger-check.yaml` e renderiza um relatório Markdown com controle de redação mais `reportJson` estruturado sem alterar o arquivo de origem.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos de barra, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita um registro de treinamento e qualificação de segurança e retorna achados, regras ignoradas e JSON estruturado |

## Configuração

Funciona pronto para uso com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Using 2026 internal archiving policy
        timeoutMs: 180000
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves de configuração, colunas e detalhes das regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca faz chamadas de rede, invoca modelos externos ou modifica arquivos fonte (veja [PRIVACY.md](PRIVACY.md) e [SECURITY.md](SECURITY.md)).
- **Escopo apenas de registro**: Não verifica autenticidade de certificados em plataformas nacionais, não avalia qualidade do conteúdo do treinamento e não embute o catálogo de funções especiais.
- **Cobertura de registro único**: Cobre apenas treinamento e qualificação; os outros 9 registros de segurança da construção estão listados em `ledger.notCovered`.
- **Limite de vigência**: O Decreto n.º 60 entra em vigor em 2026-06-01; altere `rulesFile` ao auditar registros históricos anteriores.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Tempo de execução | ESM puro multiplataforma, sem vinculações nativas |

## Extensões e uso avançado

- **Trocar conjuntos de regras para políticas legadas ou locais**: Aponte `rulesFile` para um arquivo YAML personalizado na configuração ou por chamada sem alterar código TypeScript.
- **Reverificações direcionadas**: Passe `only: ["SL-001"]` para executar novamente regras específicas após atualizar o registro.

## Perguntas frequentes

**Uma lista vazia de problemas significa que o registro está conforme?**  
Não. Verifique `skipped` para regras que não puderam ser executadas devido a colunas ou configurações ausentes, e lembre-se de que células vazias indicam apenas registros ausentes.

**Por que a correspondência de funções (`SL-009`) é intencionalmente não implementada?**  
O artigo 20 do Decreto n.º 60 trata trabalhar fora da função certificada como trabalho sem licença. Sem igualdade exata de função, a similaridade difusa poderia equiparar funções de guindaste distintas e gerar falsos negativos perigosos.

**Por que `SL-005` (educação em três níveis) limita-se a `warn`?**  
O artigo 12 do Decreto SAWS n.º 3 menciona explicitamente empresas de processamento e manufatura; regras para a construção vêm de normas setoriais ou locais, portanto `SL-005` é classificada como `derived-from-principle` e limitada a `warn`.

## Ecossistema e interoperabilidade

`dsh-safety-ledger-check` injeta apenas `tools`, registra uma única ferramenta (`safety_ledger_check`) e não adiciona chaves de serviço, slots de UI ou ouvintes de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
