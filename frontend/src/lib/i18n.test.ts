import { describe, expect, it } from "vitest";

import { parseLanguage, translations } from "@/lib/i18n";

describe("parseLanguage", () => {
  it("accepts a supported code and falls back to English", () => {
    expect(parseLanguage("te")).toBe("te");
    expect(parseLanguage(null)).toBe("en");
    expect(parseLanguage("fr")).toBe("en");
  });
});

describe("translations", () => {
  it("has every English key, with the same placeholders, in each language", () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const language of ["hi", "te", "ta"] as const) {
      expect(Object.keys(translations[language]).sort()).toEqual(Object.keys(translations.en).sort());
      for (const [key, text] of Object.entries(translations.en)) {
        expect(placeholders(translations[language][key]), `${language}.${key}`).toEqual(placeholders(text));
      }
    }
  });
});
