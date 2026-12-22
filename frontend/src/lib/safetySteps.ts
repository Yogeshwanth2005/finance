import type { FamilyProfile, FinancialAnalysis } from "@/lib/types";

// gap, held and target share a unit: rupees (emergency), crore (term), lakh (health).
export interface SafetyStep {
  key: "emergency" | "term" | "health";
  gap: number;
  held: number;
  target: number;
  pct: number;
  done: boolean;
}

function step(key: SafetyStep["key"], gap: number, held: number, target: number): SafetyStep {
  const pct = target > 0 ? Math.max(0, Math.min(100, (held / target) * 100)) : 100;
  return { key, gap, held, target, pct, done: gap <= 0 };
}

// The order is the priority order: emergency fund, then term cover, then health cover.
export function buildSafetySteps(profile: FamilyProfile, analysis: FinancialAnalysis): SafetyStep[] {
  return [
    step("emergency", analysis.emergency_gap, profile.emergency_savings, analysis.emergency_goal),
    step("term", analysis.term_gap_crore, profile.existing_term_cover_crore, analysis.recommended_term_cover_crore),
    step("health", analysis.health_gap_lakh, profile.current_health_cover_lakh, analysis.recommended_health_cover_lakh),
  ];
}

// Why the plan says "not yet": the emergency fund comes before insurance premiums, which come before investing.
export type InvestmentBlock = "emergency" | "insurance" | null;

export function getInvestmentBlock(analysis: FinancialAnalysis): InvestmentBlock {
  return analysis.emergency_gap > 0
    ? "emergency"
    : analysis.annual_insurance_budget > analysis.annual_surplus_before_protection || analysis.investable_surplus <= 0
      ? "insurance"
      : null;
}

const plain = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

// "₹2.1 L", "₹3.8 Cr"; Intl's compact notation gives no space and one decimal.
export function formatShortINR(value: number): string {
  if (Math.abs(value) >= 1e7) return `₹${plain.format(value / 1e7)} Cr`;
  if (Math.abs(value) >= 1e5) return `₹${plain.format(value / 1e5)} L`;
  return `₹${plain.format(Math.round(value))}`;
}
