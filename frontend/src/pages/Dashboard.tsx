import { useQuery } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";

import AppShell from "@/components/AppShell";
import { apiGet } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { pillDark, pillLight, pillSoft } from "@/lib/pill";
import { buildSafetySteps, formatShortINR, getInvestmentBlock, type SafetyStep } from "@/lib/safetySteps";
import { SAMPLE_PROFILE_RESPONSE } from "@/lib/sampleData";
import type { Plan, ProfileResponse } from "@/lib/types";

// The server words the score in English; map it to a translated sentence.
const scoreSentences: Record<string, string> = {
  "Strong foundation": "scoreStrong",
  "Needs attention": "scoreAttention",
  "Protection gap": "scoreGap",
};

const stepNames = { emergency: "stepEmergency", term: "stepTerm", health: "stepHealth" };
const investTexts = { emergency: "investEmergency", insurance: "investInsurance", ready: "investReady" };
const crore = (value: number) => `₹${value.toFixed(2)} Cr`;
const sectionTitle = "text-[28px] font-bold leading-tight tracking-[-0.03em] sm:text-[32px]";

function StepCard({ step, index, months }: { step: SafetyStep; index: number; months: number }) {
  const { t } = useI18n();
  const emergency = step.key === "emergency";
  const color = step.done ? "#0d7a5f" : emergency ? "#a16207" : "#b42318";

  let headline = t("stepDone");
  let detail: string;
  if (emergency) {
    if (!step.done) headline = formatShortINR(step.gap);
    detail = t(step.done ? "emergencyDone" : "emergencyShort", { held: formatShortINR(step.held), target: formatShortINR(step.target), months });
  } else {
    const format = step.key === "term" ? crore : (value: number) => formatShortINR(value * 100_000);
    const gap = step.key === "term" ? formatShortINR(step.gap * 10_000_000) : format(step.gap);
    if (!step.done) headline = t("coverGap", { amount: gap });
    detail = t("coverDetail", { held: format(step.held), target: format(step.target) });
  }

  return (
    <article className="flex min-w-0 flex-col rounded-3xl bg-[#f5f5f5] p-5 sm:p-7" data-testid={`dashboard-step-${step.key}`}>
      <h3 className="text-[13px] font-semibold text-[#555555]">{index + 1}. {t(stepNames[step.key])}</h3>
      <p className="mt-4 text-[40px] font-bold leading-tight tracking-[-0.03em]" style={{ color: step.done ? color : emergency ? "#141414" : color }} data-testid={`dashboard-step-${step.key}-headline`}>{headline}</p>
      <p className="mt-3 text-[15px] leading-6 text-[#555555]">{detail}</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e2e2e2]" role="progressbar" aria-label={t(stepNames[step.key])} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(step.pct)}>
        <div className="h-full rounded-full" style={{ width: `${step.pct}%`, backgroundColor: color }} />
      </div>
      <div className="mt-auto pt-4">
        {emergency
          ? <a href="#money" className={`${pillDark} w-full text-sm`}>{t("seeBudget")}</a>
          : <Link to="/insurance" className={`${pillDark} w-full text-sm`} data-testid={`dashboard-review-insurance-${step.key}`}>{t("reviewInsurance")}</Link>}
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const query = useQuery({ queryKey: ["profile"], queryFn: () => apiGet<ProfileResponse>("/profile"), retry: false });
  const plansQuery = useQuery({ queryKey: ["plans"], queryFn: () => apiGet<Plan[]>("/plans"), retry: false });
  if (user && user.role !== "admin" && !user.profile_complete) return <Navigate to="/" replace />;
  if (query.isPending) {
    return (
      <AppShell>
        <p role="status" className="px-4 py-24 text-center text-[#6b6b6b]" data-testid="dashboard-loading">{t("loading")}</p>
      </AppShell>
    );
  }

  const { profile, analysis } = query.data ?? SAMPLE_PROFILE_RESPONSE;
  const steps = buildSafetySteps(profile, analysis);
  const openSteps = steps.filter((step) => !step.done).length;
  const insuranceGap = steps.some((step) => step.key !== "emergency" && !step.done);
  const investText = investTexts[getInvestmentBlock(analysis) ?? "ready"];
  const planCount = plansQuery.data?.length ?? 0;
  const scoreSentence = scoreSentences[analysis.score_label];
  const money = [
    { key: "moneyLiving", value: analysis.annual_expenses, color: "#bdbdbd" },
    { key: "moneyEmi", value: analysis.annual_emi, color: "#666666" },
    { key: "moneyProtection", value: analysis.annual_insurance_budget, color: "#0d7a5f" },
    { key: "moneySurplus", value: analysis.investable_surplus, color: "#141414" },
  ];
  const { kpis } = analysis;
  const figures = [
    { id: "emergency-coverage", label: "emergencyCoverage", value: `${kpis.emergency_coverage_pct.toFixed(1)}%`, formula: "calcEmergency" },
    { id: "runway-months", label: "runwayMonths", value: t("monthsValue", { n: kpis.runway_months.toFixed(1) }), formula: "calcRunway" },
    { id: "term-adequacy", label: "termAdequacy", value: `${kpis.term_cover_adequacy_pct.toFixed(1)}%`, formula: "calcTerm" },
    { id: "health-adequacy", label: "healthAdequacy", value: `${kpis.health_cover_adequacy_pct.toFixed(1)}%`, formula: "calcHealth" },
    { id: "savings-rate", label: "savingsRate", value: `${kpis.savings_rate_pct.toFixed(1)}%`, formula: "calcSavings" },
    { id: "debt-to-income", label: "debtToIncome", value: `${kpis.debt_to_income_pct.toFixed(1)}%`, formula: "calcDebt" },
    { id: "cover-liabilities", label: "coverLiabilities", value: `${kpis.cover_to_liabilities_ratio.toFixed(2)}×`, formula: "calcCover" },
    { id: "liabilities-income", label: "liabilitiesIncome", value: `${kpis.liabilities_to_income_multiple.toFixed(2)}×`, formula: "calcLiabilities" },
  ];

  return (
    <AppShell footer={<div data-testid="dashboard-formula-card"><p data-testid="dashboard-formula-copy">{analysis.formula_notes.join(" ")}</p><p data-testid="dashboard-disclaimer">{analysis.disclaimer}</p></div>}>
      <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-6 [overflow-wrap:anywhere] sm:px-6">
        {!query.data && (
          <p role="alert" className="rounded-2xl bg-[#fef6df] px-5 py-3 text-sm leading-6 text-[#6b4400]" data-testid="dashboard-sample-warning">
            <strong>{t("sampleTitle")}</strong> {t("sampleBody")}
          </p>
        )}

        <section className="mx-auto flex max-w-3xl flex-col items-center pb-16 pt-10 text-center" data-testid="dashboard-header-copy">
          <p className="text-sm font-semibold text-[#6b6b6b]" data-testid="dashboard-greeting">{t("greeting")}, {profile.full_name.split(" ")[0]}</p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.15] tracking-[-0.04em] sm:text-6xl" data-testid="dashboard-heading">{t("scoreHeadline", { score: analysis.protection_score })}</h1>
          <p className="mt-5 max-w-lg text-[17px] leading-7 text-[#6b6b6b]" data-testid="dashboard-subheading">
            {t("outOf100")} {scoreSentence && t(scoreSentence)} {t(openSteps === 0 ? "stepsNone" : openSteps === 1 ? "stepsOne" : "stepsMany", { n: openSteps })}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="#next" className={pillDark}>{t("seeNext")}</a>
            <a href="#money" className={pillSoft}>{t("seeMoney")}</a>
          </div>
        </section>

        <section id="next" className="scroll-mt-28" data-testid="dashboard-next-steps-section">
          <h2 className={sectionTitle} data-testid="dashboard-next-steps-title">{t("nextTitle")}</h2>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {steps.map((step, index) => <StepCard key={step.key} step={step} index={index} months={analysis.emergency_months} />)}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 text-sm text-[#6b6b6b]">
            {insuranceGap && <p data-testid="dashboard-premium">{t("premiumLine")} <strong className="text-[#141414]">{t("perYear", { amount: formatShortINR(analysis.annual_insurance_budget) })}</strong></p>}
            <Link to="/insurance" className="flex min-h-11 items-center font-semibold text-[#141414] underline underline-offset-4" data-testid="insurance-status-plans-link">
              {t(planCount === 0 ? "plansNone" : planCount === 1 ? "plansOne" : "plansMany", { n: planCount })}
            </Link>
          </div>
        </section>

        <section id="money" className="scroll-mt-28 pt-14" data-testid="dashboard-cashflow-card">
          <h2 className={sectionTitle} data-testid="dashboard-cashflow-title">{t("moneyTitle")}</h2>
          <p className="mt-2 text-[15px] text-[#6b6b6b]" data-testid="dashboard-household-income">{t("incomeLine", { amount: formatShortINR(analysis.annual_household_income) })}</p>
          <div className="mt-4 rounded-3xl border border-[#ececec] p-4 sm:p-7">
            <div className="flex h-7 gap-[3px] overflow-hidden rounded-full" aria-hidden="true">
              {money.filter((part) => part.value > 0).map((part) => <div key={part.key} style={{ flex: `${part.value} 1 0`, backgroundColor: part.color }} />)}
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {money.map((part) => (
                <div key={part.key} data-testid={`dashboard-cashflow-${part.key}`}>
                  <dt className="flex items-center gap-2 text-sm text-[#555555]"><span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: part.color }} />{t(part.key)}</dt>
                  <dd className="mt-1 text-2xl font-bold tracking-tight">{formatShortINR(part.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-5 flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#141414] p-6 text-white sm:flex-row sm:items-center sm:p-8" data-testid="dashboard-investments-link-card">
            <div>
              <h3 className="text-[22px] font-bold tracking-tight" data-testid="investments-link-title">{t("investTitle")}</h3>
              <p className="mt-2 text-[15px] leading-6 text-white/75" data-testid="investments-link-copy">{t(investText)}</p>
            </div>
            <Link to="/investments" className={`${pillLight} shrink-0`} data-testid="dashboard-investments-link">{t("openInvestments")}</Link>
          </div>
        </section>

        <section className="pt-16" data-testid="dashboard-profile-kpi-section">
          <h2 className={sectionTitle} data-testid="dashboard-profile-kpi-title">{t("numbersTitle")}</h2>
          <p className="mt-2 text-[15px] text-[#6b6b6b]">{t("numbersNote")}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {figures.map((figure) => (
              <div key={figure.id} className="min-w-0 rounded-2xl border border-[#ececec] p-5" data-testid={`kpi-${figure.id}`}>
                <p className="text-sm font-semibold text-[#555555]">{t(figure.label)}</p>
                <p className="mt-2 text-[32px] font-bold leading-tight tracking-[-0.02em]" data-testid={`kpi-${figure.id}-value`}>{figure.value}</p>
                <p className="mt-2 text-[13px] leading-5 text-[#6b6b6b]" data-testid={`kpi-${figure.id}-formula`}>{t(figure.formula)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
