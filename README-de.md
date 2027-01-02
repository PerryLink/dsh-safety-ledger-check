# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-safety-ledger-check` ist ein DeepSeek-Harness-Plugin für Arbeitssicherheitsbeauftragte, Dokumentationsstellen und Bauüberwacher zur Prüfung von Sicherheits-Schulungs- und Qualifikationsregistern. Es liest ein flaches JSON- oder YAML-Register (eine Zeile pro Ereignis), wendet 10 versionierte Regeln (`2026.1`) auf 24/32-Stunden-Schulungen, dreistufige Unterweisung, vier Archivangaben, Sonderarbeits-Zertifikate, Gültigkeit und sechsmonatige Probezeit an und liefert Markdown plus strukturiertes JSON mit wörtlichen Quellenangaben.

![dsh-safety-ledger-check Toolkarte](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Geltungsdatum & Abgrenzung**: Geprüft wird ausschließlich das **Register**, nicht die Baustelle. Das Regelwerk zitiert SAWS-Dekret Nr. 3 und MOHURD-Dekret Nr. 60 (verkündet am 2025-12-17, **wirksam ab 2026-06-01**, hebt Dok. 75 [2008] auf; für ältere Register ein Vorgänger-Regelwerk nutzen). Keine Online-Echtheitsprüfung, kein eingebetteter Berufskatalog; abgedeckt wird nur 1 der 10 Sicherheitsregister. `SL-009` (Zertifikats- vs. Einsatzberuf) steht bewusst unter `notImplemented`, um gefährliche falsch-negative Ergebnisse durch unscharfen Textabgleich zu vermeiden.

## Schnellstart

1. Plugin installieren:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Im Profile aktivieren:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Installation prüfen und Beispiel ausführen:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Das Beispiel (`samples/quickstart/input/SL-001-unsafe.yaml`) liefert `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` und `skipped: 0`.

![dsh-safety-ledger-check Quickstart-Ausgabe](docs/assets/quickstart.png)

Deinstallation: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Kernfunktionen

- **10 versionierte Regeln (`2026.1`)**: 24/32-Stunden-Schulung, dreistufige Unterweisung, vier Archivelemente, Zertifikatsnummern, Gültigkeitsfenster, 6-Monats-Probezeit und Vorlagen-Platzhalter.
- **Evidenzgebundene Schweregradgrenzen**: `direct` bis `error`; `derived-from-principle` (`SL-005`) bis `warn`; `institutional-configuration` (`SL-011`) bis `info`.
- **Bewusste Sicherheitsausnahme (`SL-009`)**: Als `notImplemented` ausgewiesen, um riskante Fuzzy-Treffer zu vermeiden.
- **Wörtliches Zitations-Gate**: Klauseln in `rules/evidence/clauses.md`, geprüft durch `pnpm run check:citations`.
- **Transparente Skips**: Fehlende Spalten oder deaktivierte Regeln stehen in `skipped`.

## Funktionsweise

![dsh-safety-ledger-check Ablaufdiagramm](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` liest JSON/YAML-Register im Speicher, normalisiert Spalten über `src/model.ts`, prüft `rules/safety-ledger-check.yaml` und gibt Markdown sowie `reportJson` schreibgeschützt zurück.

## Befehle, Tools & UI

Registriert 1 Nur-Lese-Tool ohne Slash-Befehle oder Web-Routen:

| Tool | Parameter | Beschreibung |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (eines erforderlich), `rulesFile` (optional), `only` (optional) | Prüft ein Sicherheits-Qualifikationsregister und liefert Befunde und JSON |

## Konfiguration

Sofort einsatzbereit; 5 optionale Schlüssel in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Gemäß interner Archivierungsrichtlinie 2026
        timeoutMs: 180000
```

Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []` (siehe [PRIVACY.md](PRIVACY.md) und [SECURITY.md](SECURITY.md)).
- **Nur Registerumfang**: Keine Online-Zertifikatsprüfung und keine Bewertung der Schulungsqualität.
- **Einzelregister**: Deckt nur das Sicherheits-Schulungs- und Qualifikationsregister ab.
- **Stichtagsgrenze**: Dekret Nr. 60 gilt ab 2026-06-01; für ältere Register `rulesFile` wechseln.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformübergreifendes reines ESM |

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene/historische Regelwerke**: Benutzerdefinierte YAML-Datei über `rulesFile` einbinden.
- **Gezielte Nachprüfung**: `only: ["SL-001"]` übergeben.

## FAQ

**Bedeutet eine leere Fundliste vollständige Konformität?**
Nein. Prüfen Sie `skipped`; leere Zellen zeigen lediglich fehlende Registereinträge an.

**Warum ist `SL-009` unter `notImplemented`?**
Unscharfer Textabgleich könnte unterschiedliche Kran-Tätigkeiten verwechseln und gefährliche falsch-negative Ergebnisse erzeugen.

**Warum ist `SL-005` auf `warn` gedeckelt?**
Art. 12 des Dekrets Nr. 3 nennt ausdrücklich Fertigungsbetriebe; für den Bau gilt `derived-from-principle` mit Obergrenze `warn`.

## Ökosystem & Interoperabilität

Registriert nur `safety_ledger_check` unter `tools` und ergänzt `dsh-safety-brief-check`. Gesamtübersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).
