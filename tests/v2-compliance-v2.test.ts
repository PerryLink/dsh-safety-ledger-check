import { describe, it, expect } from 'vitest';
import {
  evaluateSafetyLedger,
  checkRuleFreshness,
  SAFETY_LEDGER_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-safety-ledger-check v2 compliance module', () => {
  it('passes properly closed major hazard with verification photo', () => {
    const res = evaluateSafetyLedger(
      {
        items: [
          {
            id: 'HZ-001',
            level: 'major',
            owner: '王安全',
            dueDate: '2026-12-10',
            closed: true,
            hasVerificationPhoto: true,
          },
        ],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags overdue open hazard and major hazard closed without photo', () => {
    const res = evaluateSafetyLedger(
      {
        items: [
          {
            id: 'HZ-002',
            level: 'major',
            owner: '',
            dueDate: '2026-12-01',
            closed: false,
          },
          {
            id: 'HZ-003',
            level: 'major',
            owner: '李整改',
            dueDate: '2026-12-05',
            closed: true,
            hasVerificationPhoto: false,
          },
        ],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(3);
  });

  it('flags stale high-volatility safety ledger rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(SAFETY_LEDGER_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
