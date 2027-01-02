# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 기본 PTC 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인
<!-- /automd:compat -->

## 개요

`dsh-safety-ledger-check`는 건설 현장 안전관리자, 자료 담당자 및 감리자를 위한 DeepSeek Harness 안전 자격 대장 검증 플러그인입니다. 평면 JSON 또는 YAML 대장(1인 1건 1행)을 읽어 내장된 10개 규칙으로 직무 전 교육 시간(24/32시간), 3급 안전교육, 교육 기록 4요소, 특수작업 자격증 번호 및 유효기간, 6개월 수습기간을 행 단위로 검증하고 조문 인용이 포함된 Markdown 보고서와 구조화된 JSON을 출력합니다.

![dsh-safety-ledger-check 도구 결과 카드](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **법규 시행일 및 검증 경계 안내**: 본 플러그인은 현장이 아닌 **대장**을 검증합니다. 규칙집은 구 안전감독총국령 제3호 및 주건부령 제60호(2025-12-17 공포, **2026-06-01 시행**, 건질〔2008〕75호 폐지)를 인용합니다(2026-06-01 이전 대장은 구 규칙집 사용). 전국 규제 플랫폼의 자격증 진위 조회나 특수작업 직종 목록 내장은 수행하지 않으며, 10종 안전 대장 중 「안전교육 및 자격 대장」 1종만 다룹니다. `SL-009`(자격 직종과 실제 직종 일치)는 유사 매칭의 고위험 오탐을 막기 위해 의도적으로 `notImplemented`로 표시됩니다.

## 빠른 시작

1. 플러그인 설치:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. profile에서 활성화:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. 설치 확인 및 내장 샘플 실행:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   내장 샘플(`samples/quickstart/input/SL-001-unsafe.yaml`)은 `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0`, `skipped: 0`을 반환합니다.

![dsh-safety-ledger-check 빠른 시작 결과](docs/assets/quickstart.png)

제거 명령: `dsh plugin --profile <name> remove dsh-safety-ledger-check`.

## 핵심 기능

- **10개 버전화 규칙(`2026.1`)**: 신규 24시간, 관리자 32시간, 3급 교육, 교육 기록 4요소, 특수작업 자격증 번호, 유효기간, 6개월 수습기간, 템플릿 플레이스홀더 점검.
- **근거 등급 연동 심각도 상한**: `direct`는 `error` 가능, `derived-from-principle`(`SL-005`)은 `warn` 상한, `institutional-configuration`(`SL-011`)은 `info` 상한.
- **고위험 규칙 의도적 미구현(`SL-009`)**: 유사 문자열 매칭의 위험을 피하기 위해 `notImplemented`로 명시.
- **원문 인용 게이트**: `rules/evidence/clauses.md`를 `pnpm run check:citations`로 상시 검증.
- **투명한 건너뜀 보고**: 누락 열이나 비활성 규칙은 `skipped`에 기록.

## 동작 원리

![dsh-safety-ledger-check 검증 흐름도](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check`는 JSON/YAML 대장을 메모리에서 읽고 `src/model.ts` 별칭 매핑으로 필드를 정규화한 뒤 `rules/safety-ledger-check.yaml`을 평가해 원본 수정 없이 Markdown과 `reportJson`을 반환합니다.

## 명령어, 도구 및 UI

읽기 전용 도구 1개만 등록하며 슬래시 명령어나 웹 라우트는 추가하지 않습니다:

| 도구명 | 매개변수 | 설명 |
|---|---|---|
| `safety_ledger_check` | `file` / `material`(택1), `rulesFile`(선택), `only`(선택) | 안전교육·자격 대장을 검증하고 등급별 차이 목록과 JSON 반환 |

## 설정

기본 상태로 바로 사용할 수 있으며 `cordis.yml`에서 5개 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 덮어쓸 수 있습니다:

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: 2026년 기관 보관 세칙 적용
        timeoutMs: 180000
```

전체 설정과 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`([PRIVACY.md](PRIVACY.md), [SECURITY.md](SECURITY.md) 참고).
- **대장 자가 정합성만 검증**: 자격증 진위 조회나 교육 내용 적정성 평가는 수행하지 않습니다.
- **단일 대장 범위**: 10종 중 안전교육·자격 대장만 포함합니다.
- **시행일 경계**: 제60호령은 2026-06-01 시행이므로 과거 대장은 `rulesFile`을 전환하세요.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 실행 환경 | 크로스 플랫폼 순수 ESM |

## 확장 및 고급 활용

- **과거/지역 세칙 전환**: `rulesFile`로 사용자 정의 YAML 규칙을 지정할 수 있습니다.
- **지정 규칙 재검증**: `only: ["SL-001"]`으로 특정 항목만 재검토합니다.

## FAQ

**이슈가 0건이면 완전히 적법한가요?**
아니요. `skipped` 배열을 함께 확인해야 하며 빈 칸은 대장 미기재만을 뜻합니다.

**`SL-009`(직종 일치)를 구현하지 않은 이유는?**
유사 문자열 비교가 서로 다른 크레인 직종을 동일시해 위험한 미탐을 유발할 수 있어 의도적으로 `notImplemented`로 두었습니다.

**`SL-005`(3급 교육)의 상한이 `warn`인 이유는?**
제3호령 제12조 원문이 가공·제조업을 명시하므로 건설업 3급 교육은 `derived-from-principle`로 `warn` 상한을 적용합니다.

## 생태계 및 상호운용

`tools`에 `safety_ledger_check` 1개만 등록하며 `dsh-safety-brief-check` 등과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) 라이선스를 따릅니다.
