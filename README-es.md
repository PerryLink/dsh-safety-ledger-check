# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-safety-ledger-check` es un plugin de DeepSeek Harness para responsables de seguridad, controladores documentales y supervisores que auditan registros de formación y cualificación de seguridad en obra. Lee un registro plano en JSON o YAML (un evento por trabajador y fila), aplica 10 reglas versionadas (`2026.1`) sobre horas de formación (24/32 h), educación en tres niveles, cuatro elementos de archivo, certificados de operaciones especiales, vigencia y periodo de prueba de 6 meses, y entrega un informe Markdown más JSON con citas literales.

![Tarjeta de resultados dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Aviso de vigencia normativa y límites**: Este plugin audita el **registro**, no la obra. Cita el Decreto SAWS n.º 3 y el Decreto MOHURD n.º 60 (promulgado el 2025-12-17, **en vigor desde el 2026-06-01**, derogando el Doc. 75 [2008]; utilice un conjunto anterior para registros previos al 2026-06-01). No consulta registros nacionales de autenticidad, no incluye el catálogo oficial de oficios y cubre solo 1 de los 10 libros de seguridad. `SL-009` (oficio certificado vs. real) figura intencionadamente como `notImplemented` para evitar falsos negativos peligrosos por coincidencia difusa.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Actívalo en tu profile:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Verifica la instalación y ejecuta la muestra incluida:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   La muestra (`samples/quickstart/input/SL-001-unsafe.yaml`) devuelve `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` y `skipped: 0`.

![Salida quickstart dsh-safety-ledger-check](docs/assets/quickstart.png)

Desinstalación: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Capacidades principales

- **10 reglas versionadas (`2026.1`)**: Formación previa de 24 h, directivos 32 h, educación en tres niveles, cuatro elementos documentales, números y vigencia de certificados, prueba de 6 meses y marcadores de plantilla.
- **Severidad ligada al nivel de evidencia**: `direct` hasta `error`; `derived-from-principle` (`SL-005`) acotada a `warn`; `institutional-configuration` (`SL-011`) acotada a `info`.
- **Omisión explícita por seguridad (`SL-009`)**: Marcada en `notImplemented` para evitar coincidencias aproximadas inseguras.
- **Guardia de citas literales**: Cláusulas verificadas en `rules/evidence/clauses.md` mediante `pnpm run check:citations`.
- **Omisiones transparentes**: Columnas faltantes o reglas desactivadas se reportan en `skipped`.

## Cómo funciona

![Diagrama de flujo dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` lee el registro JSON/YAML en memoria, normaliza alias de columnas mediante `src/model.ts`, aplica `rules/safety-ledger-check.yaml` y devuelve Markdown y `reportJson` sin modificar el archivo original.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura sin comandos slash ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (uno requerido), `rulesFile` (opcional), `only` (opcional) | Audita un registro de formación y cualificación de seguridad y devuelve hallazgos y JSON |

## Configuración

Funciona sin configuración; en `cordis.yml` admite 5 claves opcionales (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Según política interna de archivo 2026
        timeoutMs: 180000
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves y reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []` (véase [PRIVACY.md](PRIVACY.md) y [SECURITY.md](SECURITY.md)).
- **Solo ámbito de registro**: No verifica autenticidad en línea ni calidad del temario.
- **Cobertura de un solo libro**: Solo cubre el registro de formación y cualificación.
- **Fecha de entrada en vigor**: El Decreto 60 rige desde el 2026-06-01; cambia `rulesFile` para registros históricos.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma |

## Extensiones y uso avanzado

- **Reglas históricas o locales**: Usa `rulesFile` para cargar tu propio YAML sin tocar código TypeScript.
- **Revisión selectiva**: Pasa `only: ["SL-001"]`.

## FAQ

**¿Una lista vacía significa cumplimiento total?**
No. Revisa `skipped` y recuerda que las celdas vacías solo indican ausencia de registro.

**¿Por qué `SL-009` figura en `notImplemented`?**
Una coincidencia difusa podría confundir puestos de grúa distintos y crear falsos negativos de alto riesgo.

**¿Por qué `SL-005` se limita a `warn`?**
El art. 12 del Decreto 3 menciona expresamente manufactura; para construcción es `derived-from-principle`, acotado a `warn`.

## Ecosistema e interoperabilidad

Registra únicamente `safety_ledger_check` en `tools` y combina con `dsh-safety-brief-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licencia [Apache License 2.0](LICENSE).
