import { useI18n } from "@/lib/i18n";
import { pillOutline } from "@/lib/pill";

export default function LanguageSelect() {
  const { language, languageOptions, setLanguage, t } = useI18n();
  return (
    <label className={`${pillOutline} !px-3 !py-0 text-[13px]`} data-testid="header-language-control">
      <select value={language} onChange={(event) => void setLanguage(event.target.value as typeof language)} className="h-10 bg-transparent outline-none" aria-label={t("language")} data-testid="header-language-select">
        {languageOptions.map((option) => <option key={option.value} value={option.value}>{option.short}</option>)}
      </select>
    </label>
  );
}
