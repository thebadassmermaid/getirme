/** Para her zaman minor unit (kuruş/cent) + ISO 4217 kod olarak taşınır. */
export interface Money { amountMinor: number; currency: string; }

export const money = (amountMinor: number, currency: string): Money => ({ amountMinor, currency });

/** Sunum katmanı için locale-duyarlı formatlama. */
export function formatMoney(m: Money, locale = "tr-TR", minorUnit = 2): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: m.currency }).format(
    m.amountMinor / 10 ** minorUnit,
  );
}
export const addMoney = (a: Money, b: Money): Money => {
  if (a.currency !== b.currency) throw new Error("currency mismatch");
  return { amountMinor: a.amountMinor + b.amountMinor, currency: a.currency };
};
