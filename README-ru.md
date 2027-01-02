# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к режиму PTC по умолчанию в `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Локальный офлайн-плагин только для чтения
<!-- /automd:compat -->

## Обзор

`dsh-safety-ledger-check` — локальный плагин DeepSeek Harness для инженеров по охране труда, делопроизводителей и технадзора, проверяющий реестр обучения и допусков по безопасности в строительстве. Он читает плоский JSON или YAML (одно событие на строку), применяет 10 версионированных правил (`2026.1`) по часам обучения (24/32 ч), трёхступенчатому инструктажу, четырём элементам архива, удостоверениям спецработ, сроку действия и 6-месячной стажировке, возвращая Markdown-отчёт и JSON с дословными цитатами норм.

![Карточка результатов dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **Дата вступления в силу и границы проверки**: Плагин проверяет **реестр**, а не площадку. Набор правил ссылается на Указ SAWS № 3 и Указ MOHURD № 60 (опубликован 2025-12-17, **вступает в силу 2026-06-01**, отменяя док. № 75 [2008]; для реестров до 2026-06-01 используйте прежние правила). Онлайн-проверка подлинности удостоверений и встроенный справочник профессий отсутствуют; охвачен только 1 из 10 журналов безопасности. Правило `SL-009` (соответствие профессии в удостоверении) намеренно помечено `notImplemented` во избежание опасных ложноотрицательных совпадений.

## Быстрый старт

1. Установите плагин:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. Включите в profile:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. Проверьте установку и запустите встроенный пример:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Пример (`samples/quickstart/input/SL-001-unsafe.yaml`) возвращает `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` и `skipped: 0`.

![Вывод quickstart dsh-safety-ledger-check](docs/assets/quickstart.png)

Удаление: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## Основные возможности

- **10 версионированных правил (`2026.1`)**: Обучение 24/32 ч, трёхступенчатый инструктаж, четыре элемента архива, номера и сроки удостоверений, 6-месячная стажировка и шаблонные заглушки.
- **Серьёзность по уровню доказательности**: `direct` до `error`; `derived-from-principle` (`SL-005`) до `warn`; `institutional-configuration` (`SL-011`) до `info`.
- **Явное исключение ради безопасности (`SL-009`)**: Указано в `notImplemented` вместо рискованного нечёткого сравнения.
- **Контроль дословных цитат**: Нормы в `rules/evidence/clauses.md` проверяются через `pnpm run check:citations`.
- **Прозрачные пропуски**: Отсутствующие столбцы и отключённые правила выводятся в `skipped`.

## Принцип работы

![Схема проверки dsh-safety-ledger-check](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` читает JSON/YAML в памяти, нормализует столбцы через `src/model.ts`, применяет `rules/safety-ledger-check.yaml` и возвращает Markdown и `reportJson` без изменения исходного файла.

## Команды, инструменты и интерфейс

Регистрирует 1 инструмент только для чтения без слеш-команд и веб-маршрутов:

| Инструмент | Параметры | Описание |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (один обязателен), `rulesFile` (опц.), `only` (опц.) | Проверяет реестр обучения и допусков по безопасности и возвращает замечания и JSON |

## Конфигурация

Работает из коробки; 5 опциональных ключей в `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: По внутреннему регламенту архивирования 2026
        timeoutMs: 180000
```

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Офлайн и только чтение**: `network: false`, `writes: []`, `external: []` (см. [PRIVACY.md](PRIVACY.md) и [SECURITY.md](SECURITY.md)).
- **Только проверка реестра**: Не проверяет подлинность удостоверений онлайн и качество учебной программы.
- **Один из десяти журналов**: Охватывает только реестр обучения и квалификаций.
- **Дата вступления в силу**: Указ № 60 действует с 2026-06-01; для исторических реестров укажите другой `rulesFile`.

## Совместимость

| Параметр | Требование |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к режиму PTC по умолчанию в `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Менеджер пакетов | `pnpm@11.28.5` |
| Среда | Кроссплатформенный чистый ESM |

## Расширение и продвинутое использование

- **Исторические или локальные правила**: Укажите свой YAML через `rulesFile`.
- **Выборочная проверка**: Передайте `only: ["SL-001"]`.

## FAQ

**Означает ли пустой список замечаний полное соответствие?**
Нет. Проверьте `skipped` и помните, что пустая ячейка говорит лишь об отсутствии записи в реестре.

**Почему `SL-009` помечено как `notImplemented`?**
Нечёткое сравнение может смешать разные крановые специальности и создать опасный ложноотрицательный результат.

**Почему `SL-005` ограничено уровнем `warn`?**
Статья 12 Указа № 3 прямо указывает обрабатывающие предприятия; для строительства это `derived-from-principle` с потолком `warn`.

## Экосистема и совместимость

Регистрирует только `safety_ledger_check` в `tools` и сочетается с `dsh-safety-brief-check`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Лицензия [Apache License 2.0](LICENSE).
