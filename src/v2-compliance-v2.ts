export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface HazardLedgerItem {
  id: string;
  level: 'major' | 'general';
  owner?: string;
  dueDate?: string;
  closed: boolean;
  hasVerificationPhoto?: boolean;
}

export interface SafetyLedgerPayload {
  items?: readonly HazardLedgerItem[];
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-safety-ledger-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SAFETY_LEDGER_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SLC-001',
    title: '安全隐患整改责任人与超期未闭环校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'SLC-002',
    title: '重大隐患销号复查佐证完整性校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSafetyLedger(
  payload: SafetyLedgerPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const items = payload.items ?? [];

  for (const item of items) {
    if (!item.owner || item.owner.trim().length === 0) {
      findings.push({
        ruleId: 'SLC-001',
        title: '安全隐患整改责任人与超期未闭环校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `items.${item.id}.owner`,
        message: `隐患 ${item.id} 未落实整改责任人。`,
      });
    }

    if (!item.closed && item.dueDate) {
      const dueMs = Date.parse(item.dueDate);
      if (!Number.isNaN(dueMs) && dueMs < now.getTime()) {
        findings.push({
          ruleId: 'SLC-001',
          title: '安全隐患整改责任人与超期未闭环校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: `items.${item.id}.dueDate`,
          message: `隐患 ${item.id}（${item.level === 'major' ? '重大' : '一般'}）已超期（截止 ${item.dueDate}）仍未闭环整改。`,
        });
      }
    }

    if (item.closed && item.level === 'major' && !item.hasVerificationPhoto) {
      findings.push({
        ruleId: 'SLC-002',
        title: '重大隐患销号复查佐证完整性校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `items.${item.id}.hasVerificationPhoto`,
        message: `重大隐患 ${item.id} 标记已销号，但缺少复查影像或验收佐证。`,
      });
    }
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-safety-ledger-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SAFETY_LEDGER_RULES, now),
    findings,
    disclaimer: '本结果仅为安全生产隐患台账形式预检参考，不替代应急管理部门或专职安管人员现场核查。',
  };
}
