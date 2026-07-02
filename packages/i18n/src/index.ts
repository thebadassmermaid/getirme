import tr from "./resources/tr.json" with { type: "json" };
import en from "./resources/en.json" with { type: "json" };

export const resources = { "tr-TR": tr, "en-US": en } as Record<string, Record<string, string>>;
export type TranslationKey = keyof typeof tr;

export function translate(locale: string, key: string, fallbackLocale = "tr-TR"): string {
  return resources[locale]?.[key] ?? resources[fallbackLocale]?.[key] ?? key;
}
