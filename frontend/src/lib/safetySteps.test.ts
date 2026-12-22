import { describe, expect, it } from "vitest";

import { buildSafetySteps, formatShortINR, getInvestmentBlock } from "@/lib/safetySteps";
import { SAMPLE_PROFILE_RESPONSE } from "@/lib/sampleData";

const { profile, analysis } = SAMPLE_PROFILE_RESPONSE;

describe("buildSafetySteps", () => {
  it("returns emergency, term and health with their gaps", () => {
    const steps = buildSafetySteps(profile, analysis);
    expect(steps.map((step) => step.key)).toEqual(["emergency", "term", "health"]);
    expect(steps.map((step) => step.gap)).toEqual([210000, 3.8, 16]);
    expect(steps.map((step) => step.done)).toEqual([false, false, false]);
    expect(steps[0]).toMatchObject({ held: 300000, target: 510000 });
    expect(steps[1]).toMatchObject({ held: 0.5, target: 4.3 });
    expect(steps[2]).toMatchObject({ held: 5, target: 21 });
  });

  it("marks every step done when there are no gaps", () => {
    const steps = buildSafetySteps(profile, { ...analysis, emergency_gap: 0, term_gap_crore: 0, health_gap_lakh: 0 });
    expect(steps.every((step) => step.done)).toBe(true);
  });

  it("caps coverage at 100 percent", () => {
    const steps = buildSafetySteps({ ...profile, current_health_cover_lakh: 50 }, analysis);
    expect(steps[2].pct).toBe(100);
  });

  it("treats a zero target as fully covered", () => {
    const steps = buildSafetySteps(profile, { ...analysis, emergency_goal: 0, emergency_gap: 0 });
    expect(steps[0].pct).toBe(100);
  });
});

describe("getInvestmentBlock", () => {
  it("blocks on the emergency fund first", () => {
    expect(getInvestmentBlock(analysis)).toBe("emergency");
  });

  it("blocks on insurance when premiums exceed the surplus", () => {
    expect(getInvestmentBlock({ ...analysis, emergency_gap: 0, annual_insurance_budget: analysis.annual_surplus_before_protection + 1 })).toBe("insurance");
  });

  it("does not block otherwise", () => {
    expect(getInvestmentBlock({ ...analysis, emergency_gap: 0 })).toBeNull();
  });
});

describe("formatShortINR", () => {
  it("writes lakh and crore amounts the way the design does", () => {
    expect(formatShortINR(210000)).toBe("₹2.1 L");
    expect(formatShortINR(1702750)).toBe("₹17.03 L");
    expect(formatShortINR(38_000_000)).toBe("₹3.8 Cr");
    expect(formatShortINR(85000)).toBe("₹85,000");
    expect(formatShortINR(0)).toBe("₹0");
  });
});
