# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-safety-ledger-check` est un plugin DeepSeek Harness pour les responsables sécurité, documentalistes et superviseurs qui auditent les registres de formation et qualification sécurité chantier. Il lit un registre plat JSON ou YAML (une ligne par travailleur/événement), applique 10 règles versionnées (`2026.1`) couvrant les heures de formation (24/32 h), la formation à trois niveaux, les quatre éléments d'archive, les certificats d'opérations spéciales, leur validité et la période probatoire de 6 mois, et produit un rapport Markdown + JSON avec citations textuelles.

![Carte résultat dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Date d'entrée en vigueur et limites** : Ce plugin audite le **registre**, pas le chantier. Il cite le Décret SAWS n° 3 et le Décret MOHURD n° 60 (promulgué le 2025-12-17, **en vigueur le 2026-06-01**, abrogeant le Doc. 75 [2008] ; utilisez un jeu antérieur pour les registres avant le 2026-06-01). Il n'interroge pas les plateformes nationales d'authenticité et ne couvre qu'1 des 10 registres sécurité. `SL-009` (métier certifié vs réel) est volontairement `notImplemented` pour éviter de faux négatifs dangereux par correspondance floue.

## Démarrage rapide

1. Installez le plugin :

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Activez-le dans votre profile :

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Vérifiez l'installation et lancez l'exemple inclus :

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   L'exemple (`samples/quickstart/input/SL-001-unsafe.yaml`) renvoie `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` et `skipped: 0`.

![Sortie quickstart dsh-safety-ledger-check](docs/assets/quickstart.png)

Désinstallation : `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Fonctionnalités clés

- **10 règles versionnées (`2026.1`)** : Heures de formation 24/32 h, formation 3 niveaux, quatre éléments d'archive, certificats, validité, probation 6 mois et placeholders.
- **Sévérité liée au niveau de preuve** : `direct` jusqu'à `error` ; `derived-from-principle` (`SL-005`) plafonnée à `warn` ; `institutional-configuration` (`SL-011`) plafonnée à `info`.
- **Omission de sécurité explicite (`SL-009`)** : Classée en `notImplemented` pour éviter les faux négatifs.
- **Garde-fou de citations** : Clauses vérifiées dans `rules/evidence/clauses.md` via `pnpm run check:citations`.
- **Ignorés transparents** : Colonnes manquantes ou règles désactivées consignées dans `skipped`.

## Fonctionnement

![Diagramme de flux dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` lit le registre JSON/YAML en mémoire, normalise les colonnes via `src/model.ts`, évalue `rules/safety-ledger-check.yaml` et retourne Markdown + `reportJson` en lecture seule.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule sans commande slash ni route web :

| Outil | Paramètres | Description |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Audite un registre de formation et qualification sécurité et retourne constats et JSON |

## Configuration

Prêt à l'emploi ; 5 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Selon la politique d'archivage 2026
        timeoutMs: 180000
```

Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` (voir [PRIVACY.md](PRIVACY.md) et [SECURITY.md](SECURITY.md)).
- **Périmètre registre uniquement** : Ne vérifie ni l'authenticité en ligne des certificats ni la qualité du programme.
- **Couverture d'un seul registre** : Uniquement le registre formation et qualification sécurité.
- **Date d'entrée en vigueur** : Décret 60 applicable au 2026-06-01 ; changez `rulesFile` pour les archives antérieures.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Environnement | ESM pur multiplateforme |

## Extensions et usage avancé

- **Jeux de règles historiques ou locaux** : Spécifiez un YAML personnalisé via `rulesFile`.
- **Contrôle ciblé** : Passez `only: ["SL-001"]`.

## FAQ

**Une liste vide signifie-t-elle une conformité totale ?**
Non. Vérifiez `skipped` et gardez en tête qu'une cellule vide reflète uniquement le registre.

**Pourquoi `SL-009` est-elle dans `notImplemented` ?**
Une correspondance floue risquerait d'assimiler deux fonctions de grue distinctes et de créer de faux négatifs critiques.

**Pourquoi `SL-005` est-elle plafonnée à `warn` ?**
L'art. 12 du Décret 3 vise l'industrie manufacturière ; pour le BTP c'est `derived-from-principle`, plafonné à `warn`.

## Écosystème et interopérabilité

Enregistre uniquement `safety_ledger_check` sur `tools` et se combine avec `dsh-safety-brief-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licence [Apache License 2.0](LICENSE).
