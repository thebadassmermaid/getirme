/** Dikeyler — restorandan alışverişe genişleme burada başlar. */
export const VERTICALS = ["FOOD", "RETAIL", "GROCERY", "SERVICE"] as const;
export type Vertical = (typeof VERTICALS)[number];
