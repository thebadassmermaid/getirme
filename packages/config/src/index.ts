import type { Vertical } from "@getirme/domain";

export interface CurrencyDef { code: string; symbol: string; minorUnit: number; }
export interface CountryDef {
  code: string; name: string; currency: string; defaultLocale: string;
  isActive: boolean; verticals: Vertical[];
}

export const CURRENCIES: CurrencyDef[] = [
  { code: "TRY", symbol: "₺", minorUnit: 2 },
  { code: "EUR", symbol: "€", minorUnit: 2 },
  { code: "USD", symbol: "$", minorUnit: 2 },
];

export const LOCALES = ["tr-TR", "en-US", "de-DE"] as const;
export type LocaleCode = (typeof LOCALES)[number];

/** Yeni ülke açmak = buraya bir satır + isActive true + i18n kaynağı. Kod değişmez. */
export const COUNTRIES: CountryDef[] = [
  { code: "TR", name: "Türkiye", currency: "TRY", defaultLocale: "tr-TR", isActive: true,  verticals: ["FOOD"] },
  { code: "DE", name: "Deutschland", currency: "EUR", defaultLocale: "de-DE", isActive: false, verticals: ["FOOD"] },
];

export const DEFAULTS = { country: "TR", locale: "tr-TR" as LocaleCode };

export function isVerticalEnabled(countryCode: string, v: Vertical): boolean {
  return COUNTRIES.find((c) => c.code === countryCode)?.verticals.includes(v) ?? false;
}
