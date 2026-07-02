interface Translatable { locale: string; name?: string | null; }
/** Çeviri listesinden locale'e uygun adı seçer; yoksa varsayılana düşer. */
export function pickName<T extends Translatable>(
  base: string, translations: T[], locale: string,
): string {
  const hit = translations.find((t) => t.locale === locale)?.name;
  return hit || base;
}
