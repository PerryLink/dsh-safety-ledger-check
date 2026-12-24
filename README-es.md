# dsh-safety-ledger-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,773** (2026-10-23 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-safety-ledger-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-safety-ledger-check` es un plugin de DeepSeek Harness para técnicos de seguridad en obra, controladores documentales y supervisores que auditan registros de formación y cualificación de seguridad de trabajadores. Lee un registro plano JSON o YAML (un evento por fila), aplica 10 reglas versionadas sobre horas de formación previa al puesto, educación de seguridad en tres niveles, elementos de archivo, números y vigencias de certificados de operaciones especiales y periodos de prueba de seis meses, y devuelve un informe Markdown más JSON estructurado con citas exactas de fila, campo y cláusula literal.

![dsh-safety-ledger-check tool result card](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Aviso de fecha de vigencia normativa y límites**: Este plugin audita el **registro**, no la obra; las celdas en blanco indican registros faltantes y no eventos ausentes. El conjunto incluido cita el Decreto SAWS n.º 3 y el Decreto MOHURD n.º 60 (promulgado 2025-12-17, **vigente 2026-06-01**, derogando el Documento n.º 75 [2008]; usa un conjunto heredado para registros anteriores a 2026-06-01). No consulta registros nacionales para verificar autenticidad, no incluye el catálogo oficial de oficios especiales y cubre solo 1 de los 10 registros de seguridad en obra. `SL-009` (oficio del certificado frente al oficio real) se marca intencionalmente como `notImplemented` para evitar falsos negativos peligrosos por coincidencia difusa.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Habilítalo en tu perfil (por defecto usa `rules/safety-ledger-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Verifica la instalación y ejecuta la muestra incluida:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Al ejecutar la muestra (`samples/quickstart/input/SL-001-unsafe.yaml`, 16 horas frente al mínimo de 24 horas) produce `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` y `skipped: 0`.

![dsh-safety-ledger-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Capacidades principales

- **10 reglas versionadas incluidas**: `rules/safety-ledger-check.yaml` (versión `2026.1`) comprueba 24 h previas al puesto, 32 h de gestión, educación en tres niveles, cuatro elementos de archivo, números de certificado de operación especial, vigencias (`dateGap >= 1 day`), periodo de prueba de seis meses y marcadores de plantilla.
- **Topes de severidad vinculados a evidencia**: Las reglas legales `direct` pueden emitir `error`; `derived-from-principle` se limita a `warn` (`SL-005`); `institutional-configuration` se limita a `info` (`SL-011`), verificado por pruebas.
- **Omisión explícita por seguridad (`SL-009`)**: Listada en `notImplemented` para evitar falsos negativos de coincidencia difusa en un requisito de alta sanción.
- **Control de citas literales**: Las cláusulas se verifican literalmente en `rules/evidence/clauses.md` mediante `pnpm run check:citations`.
- **Informe explícito de omisiones**: Columnas ausentes, reglas deshabilitadas o no seleccionadas aparecen en `skipped` con motivos explícitos.

## Cómo funciona

![dsh-safety-ledger-check flow diagram](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` analiza registros JSON o YAML en memoria, normaliza alias de columnas mediante `src/model.ts`, evalúa `rules/safety-ledger-check.yaml` y genera un informe Markdown con control de redacción más `reportJson` estructurado sin alterar el archivo fuente.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos de barra, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita un registro de formación y cualificación de seguridad y devuelve hallazgos, reglas omitidas y JSON estructurado |

## Configuración

Funciona listo para usar con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Using 2026 internal archiving policy
        timeoutMs: 180000
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves de configuración, columnas y detalles de reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca hace peticiones de red, llama a modelos externos ni modifica archivos fuente (ver [PRIVACY.md](PRIVACY.md) y [SECURITY.md](SECURITY.md)).
- **Alcance exclusivo de registro**: No verifica autenticidad de certificados en plataformas nacionales, no evalúa la calidad del temario ni incluye el catálogo de oficios especiales.
- **Cobertura de un solo registro**: Solo cubre formación y cualificación; los otros 9 registros de seguridad en obra se enumeran en `ledger.notCovered`.
- **Límite de vigencia**: El Decreto n.º 60 entra en vigor el 2026-06-01; cambia `rulesFile` al auditar registros históricos anteriores.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos |

## Extensiones y uso avanzado

- **Cambiar conjuntos de reglas para políticas heredadas o locales**: Apunta `rulesFile` a un archivo YAML personalizado en la configuración o por llamada sin modificar TypeScript.
- **Recomprobaciones dirigidas**: Pasa `only: ["SL-001"]` para volver a ejecutar reglas concretas tras actualizar el registro.

## Preguntas frecuentes

**¿Una lista vacía de problemas significa que el registro cumple la normativa?**  
No. Revisa `skipped` para ver reglas que no se ejecutaron por falta de columnas o configuración, y recuerda que las celdas vacías solo muestran registros ausentes.

**¿Por qué la coincidencia de oficios (`SL-009`) no está implementada deliberadamente?**  
El artículo 20 del Decreto n.º 60 trata trabajar fuera del oficio certificado como trabajo sin licencia. Sin igualdad exacta de oficio, la similitud difusa podría equiparar funciones de grúa distintas y crear falsos negativos peligrosos.

**¿Por qué `SL-005` (educación en tres niveles) se limita a `warn`?**  
El artículo 12 del Decreto SAWS n.º 3 nombra explícitamente empresas de procesamiento y fabricación; las normas del sector construcción provienen de disposiciones sectoriales o locales, por lo que `SL-005` se clasifica como `derived-from-principle` y se limita a `warn`.

## Ecosistema e interoperabilidad

`dsh-safety-ledger-check` solo inyecta `tools`, registra una única herramienta (`safety_ledger_check`) y no añade claves de servicio, espacios de UI ni oyentes de eventos. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de la familia PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Bajo licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
