import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import LanguageSelect from "@/components/LanguageSelect";
import { useI18n } from "@/lib/i18n";
import { pillDark, pillLight, pillSoft } from "@/lib/pill";
import { buildSafetySteps, formatShortINR } from "@/lib/safetySteps";
import { SAMPLE_PROFILE_RESPONSE } from "@/lib/sampleData";

const SIGNUP = "/login?mode=signup";
const sectionTitle = "text-[32px] font-bold leading-tight tracking-[-0.03em] sm:text-[40px]";

const heroRise = "motion-safe:animate-[hero-rise_800ms_ease-out_both]";

/** Fades a block up the first time it scrolls into view. */
function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export default function Landing() {
  const { t } = useI18n();
  const { profile, analysis } = SAMPLE_PROFILE_RESPONSE;
  const [emergency, term, health] = buildSafetySteps(profile, analysis);
  const gaps = [
    { label: "emergencyShortBy", value: formatShortINR(emergency.gap), color: "#141414" },
    { label: "termGap", value: formatShortINR(term.gap * 10_000_000), color: "#b42318" },
    { label: "healthGap", value: formatShortINR(health.gap * 100_000), color: "#b42318" },
  ];
  const features = [
    { title: "gapsTitle", body: "gapsBody" },
    { title: "askTitle", body: "askBody", dark: true },
    { title: "planTitle", body: "planBody" },
    { title: "chatShortTitle", body: "chatShortBody" },
  ];
  const rules = [
    { title: "stepTerm", body: "mathTerm" },
    { title: "stepHealth", body: "mathHealth" },
    { title: "stepEmergency", body: "mathEmergency" },
  ];

  return (
    <div className="min-h-svh bg-white text-[#141414] [overflow-wrap:anywhere]" data-testid="landing-page">
      <header className="border-b border-[#ececec]">
        <div className="mx-auto flex max-w-[1144px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <span className="text-lg font-bold tracking-tight">SurakshaCFO</span>
          <div className="flex items-center gap-2">
            <LanguageSelect />
            <Link to="/login" className={`${pillDark} !px-5 text-[13px]`} data-testid="landing-sign-in">{t("signIn")}</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1144px] px-4 sm:px-6">
        <section className="mx-auto flex max-w-4xl flex-col items-center pt-14 text-center sm:pt-20">
          <div className={heroRise}>
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-[-0.045em] sm:text-[72px]" data-testid="landing-heading">{t("heroTitle")}</h1>
          </div>
          <p className={`mt-6 max-w-lg text-lg leading-7 text-[#6b6b6b] ${heroRise} motion-safe:[animation-delay:350ms]`}>{t("heroBody")}</p>
          <div className={`mt-6 flex flex-wrap justify-center gap-3 ${heroRise} motion-safe:[animation-delay:700ms]`}>
            <Link to={SIGNUP} className={pillDark} data-testid="landing-check-score">{t("checkScore")}</Link>
            <a href="#how" className={pillSoft}>{t("howTitle")}</a>
          </div>
        </section>

        <Reveal>
          <section className="mt-12 rounded-[32px] bg-[#f5f5f5] p-3 sm:p-12" data-testid="landing-sample">
            <div className="rounded-3xl bg-white p-4 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold tracking-tight">{t("sampleScore", { score: analysis.protection_score })}</h2>
                <span className="rounded-full bg-[#fef6df] px-3 py-1 text-[13px] font-semibold text-[#6b4400]">{t("sampleBadge")}</span>
              </div>
              <dl className="mt-5 grid gap-4 md:grid-cols-3">
                {gaps.map((gap) => (
                  <div key={gap.label} className="min-w-0 rounded-2xl bg-[#f5f5f5] p-5">
                    <dt className="text-[13px] text-[#555555]">{t(gap.label)}</dt>
                    <dd className="mt-1 text-[32px] font-bold tracking-tight" style={{ color: gap.color }}>{gap.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section id="how" className="scroll-mt-6 pt-24">
            <h2 className={sectionTitle}>{t("howTitle")}</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {[1, 2, 3].map((number) => (
                <li key={number} className="border-t-2 border-[#141414] pt-4">
                  <h3 className="text-xl font-bold leading-7">{t(`how${number}Title`)}</h3>
                  <p className="mt-2 leading-6 text-[#6b6b6b]">{t(`how${number}Body`)}</p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        <Reveal>
          <section className="pt-24">
            <h2 className={sectionTitle}>{t("doTitle")}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {features.map((feature) => (
                <article key={feature.title} className={`min-w-0 rounded-3xl p-6 sm:p-8 ${feature.dark ? "bg-[#141414] text-white" : "bg-[#f5f5f5]"}`}>
                  <h3 className="text-2xl font-bold leading-8 tracking-tight">{t(feature.title)}</h3>
                  <p className={`mt-3 leading-6 ${feature.dark ? "text-white/75" : "text-[#555555]"}`}>{t(feature.body)}</p>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="grid gap-8 pt-28 md:grid-cols-[5fr_7fr]">
            <div>
              <h2 className={sectionTitle}>{t("mathTitle")}</h2>
              <p className="mt-3 leading-6 text-[#6b6b6b]">{t("mathBody")}</p>
            </div>
            <dl className="divide-y divide-[#ececec]">
              {rules.map((rule) => (
                <div key={rule.title} className="py-5 first:pt-0">
                  <dt className="font-bold">{t(rule.title)}</dt>
                  <dd className="leading-6">{t(rule.body)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>

        <Reveal>
          <section className="mt-24 flex flex-col items-center rounded-[32px] bg-[#141414] px-6 py-16 text-center text-white">
            <h2 className="max-w-xl text-[32px] font-bold leading-tight tracking-[-0.03em] sm:text-5xl">{t("ctaTitle")}</h2>
            <Link to={SIGNUP} className={`${pillLight} mt-6`} data-testid="landing-create-account">{t("createAccount")}</Link>
          </section>
        </Reveal>
      </main>

      <footer className="mx-auto mt-24 max-w-[1144px] px-4 pb-10 sm:px-6">
        <p className="border-t border-[#ececec] pt-6 text-[13px] leading-[1.7] text-[#6b6b6b]">{t("landingDisclaimer")}</p>
      </footer>
    </div>
  );
}
