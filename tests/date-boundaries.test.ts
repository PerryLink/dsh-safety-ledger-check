import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const ruleset = loadRuleset(readFileSync(new URL('rules/safety-ledger-check.yaml', root), 'utf8'))
const options = (ruleId: string) => ({
  plugin: 'dsh-safety-ledger-check',
  checkedAt: '2026-12-14T00:00:00.000Z',
  disabledRules: [],
  onlyRules: [ruleId],
})
function issuesOf(ruleId: string, row: Record<string, string>) {
  const report = runCheck(parseMaterial(JSON.stringify({ rows: [{ 姓名: '李强', ...row }] }), 'inline'), ruleset, options(ruleId))
  return report.issues.filter((issue) => issue.ruleId === ruleId)
}

describe('Safety-ledger date boundaries', () => {
  it('accepts working on the certificate expiry date (SL-008)', () => {
    expect(issuesOf('SL-008', { 证书有效期至: '2029-01-10', 作业日期: '2029-01-10' })).toHaveLength(0)
    expect(issuesOf('SL-008', { 证书有效期至: '2029-01-10', 作业日期: '2029-01-11' })).toHaveLength(1)
  })

  it('compares SL-007 against three calendar years, not 1095 days', () => {
    expect(issuesOf('SL-007', { 发证日期: '2024-01-01', 证书有效期至: '2027-01-01' })).toHaveLength(0)
    expect(issuesOf('SL-007', { 发证日期: '2024-01-01', 证书有效期至: '2026-12-31' })).toHaveLength(1)
  })

  it('compares SL-010 against six calendar months, not 182 days', () => {
    expect(issuesOf('SL-010', { 发证日期: '2026-01-01', 独立作业日期: '2026-07-01' })).toHaveLength(0)
    expect(issuesOf('SL-010', { 发证日期: '2026-01-01', 独立作业日期: '2026-06-30' })).toHaveLength(1)
  })
})
