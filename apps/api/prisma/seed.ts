import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/** Fiyatlar minor unit (kuruş). ₺285 -> 28500. */
const TL = (lira: number) => lira * 100;

async function main() {
  // --- para & dil & ülke ---
  await prisma.currency.createMany({
    data: [
      { code: "TRY", symbol: "₺", minorUnit: 2 },
      { code: "EUR", symbol: "€", minorUnit: 2 },
    ],
    skipDuplicates: true,
  });
  await prisma.locale.createMany({
    data: [{ code: "tr-TR", name: "Türkçe" }, { code: "en-US", name: "English" }, { code: "de-DE", name: "Deutsch" }],
    skipDuplicates: true,
  });
  await prisma.country.createMany({
    data: [
      { code: "TR", name: "Türkiye", currencyCode: "TRY", defaultLocale: "tr-TR", isActive: true },
      { code: "DE", name: "Deutschland", currencyCode: "EUR", defaultLocale: "de-DE", isActive: false },
    ],
    skipDuplicates: true,
  });

  // --- sponsorluk planları (gelir modeli) ---
  await prisma.sponsorshipPlan.createMany({
    data: [
      { code: "FREE", name: "Vitrin", monthlyPriceMinor: 0, currencyCode: "TRY", perks: { listing: true } },
      { code: "FEATURED", name: "Öne Çıkan", monthlyPriceMinor: TL(7900), currencyCode: "TRY", perks: { sponsoredSlot: true, weeklyAnalytics: true } },
      { code: "PREMIUM", name: "Premium", monthlyPriceMinor: TL(17900), currencyCode: "TRY", perks: { homepagePriority: true, banner: true, fullData: true } },
    ],
    skipDuplicates: true,
  });

  // --- örnek merchant'lar (prototipteki 18'in temsili bir alt kümesi) ---
  const merchants = [
    {
      slug: "koz-ocakbasi", name: "Köz Ocakbaşı", vertical: "FOOD", themeKey: "kebap", isSponsored: true,
      tagline: "Kuru et, ocakbaşı, dry-aged pirzola", rating: 4.9, ratingCount: 2140,
      phone: "0212 244 18 62", addressLine: "Teşvikiye Cd. No:41, Nişantaşı", hoursText: "12:00 – 00:00",
      media: [["🔥", "Ocakbaşı"], ["🥩", "Dry-aged"], ["🍷", "Mekân"]],
      categories: [
        ["Başlangıçlar", [["Humus", "Tahinli, zeytinyağlı", 120, "🥣"], ["Antep Ezme", "Acılı, cevizli", 110, "🌶️"]]],
        ["Izgaralar", [["Kuzu Pirzola", "4 parça, közde", 620, "🍖"], ["Adana Kebap", "Zırh kıyması", 420, "🌶️"]]],
        ["Salatalar", [["Çoban Salata", "Domates, salatalık", 95, "🥗"]]],
      ],
    },
    {
      slug: "uzak-dogu-mutfagi", name: "Uzak Doğu Mutfağı", vertical: "FOOD", themeKey: "dogu", isSponsored: true,
      tagline: "Noodle, sushi, Kore mutfağı", rating: 4.7, ratingCount: 1360,
      phone: "0212 293 55 07", addressLine: "Serdar-ı Ekrem Sk. No:12, Galata", hoursText: "12:00 – 23:00",
      media: [["🥢", "Wok"], ["🍣", "Sushi bar"], ["🏮", "Mekân"]],
      categories: [
        ["Noodle & Udon", [["Pad Thai", "Karides, fıstık", 295, "🍜"], ["Ramen", "Tonkotsu, yumurta", 315, "🍥"]]],
        ["Kore Mutfağı", [["Bibimbap", "Taş kâsede sebze, yumurta", 290, "🍚"]]],
        ["Sushi & Roll", [["California Roll (8)", "Yengeç, avokado", 265, "🍣"], ["Dragon Roll (8)", "Karides tempura", 345, "🐉"]]],
      ],
    },
    {
      slug: "smash-lab", name: "Smash Lab", vertical: "FOOD", themeKey: "burger", isSponsored: true,
      tagline: "Smash burger, trüflü patates", rating: 4.8, ratingCount: 1890,
      phone: "0216 330 44 21", addressLine: "Moda Cd. No:88, Kadıköy", hoursText: "11:30 – 23:30",
      media: [["🍔", "Double smash"], ["🍟", "Trüf patates"], ["🧑‍🍳", "Açık mutfak"]],
      categories: [
        ["Burgerler", [["Klasik Smash", "180gr dana, cheddar", 295, "🍔"], ["Double Trüf", "Çift köfte, trüf mayo", 395, "🍔"]]],
        ["Yanında", [["Trüflü Patates", "Parmesan, kekik", 135, "🍟"]]],
      ],
    },
    {
      slug: "yesil-sofra", name: "Yeşil Sofra", vertical: "FOOD", themeKey: "vegan", isSponsored: false,
      tagline: "%100 bitki bazlı, vegan", rating: 4.7, ratingCount: 830,
      phone: "0212 293 18 24", addressLine: "Cihangir, Beyoğlu", hoursText: "10:00 – 22:00",
      media: [["🌱", "Bitki bazlı"], ["🥙", "Falafel"], ["🥤", "Taze pres"]],
      categories: [
        ["Ana Yemekler", [["Buddha Bowl", "Kinoa, avokado, nohut", 235, "🥗"], ["Vegan Burger", "Nohut köftesi", 245, "🍔"]]],
        ["Tatlılar", [["Vegan Brownie", "Hurma, kakao", 110, "🍫"]]],
      ],
    },
  ] as const;

  for (const m of merchants) {
    const created = await prisma.merchant.upsert({
      where: { slug: m.slug },
      update: {},
      create: {
        slug: m.slug, name: m.name, vertical: m.vertical as any, themeKey: m.themeKey,
        isSponsored: m.isSponsored, tagline: m.tagline, rating: m.rating, ratingCount: m.ratingCount,
        phone: m.phone, addressLine: m.addressLine, hoursText: m.hoursText, countryCode: "TR",
        media: { create: m.media.map(([e, l], i) => ({ placeholderEmoji: e, label: l, sort: i })) },
      },
    });
    for (const [ci, [catName, items]] of m.categories.entries()) {
      const cat = await prisma.category.create({ data: { merchantId: created.id, name: catName, sort: ci } });
      for (const [n, d, lira, e] of items as any[]) {
        await prisma.item.create({
          data: {
            merchantId: created.id, categoryId: cat.id, name: n, description: d,
            priceMinor: TL(lira), currencyCode: "TRY", placeholderEmoji: e,
          },
        });
      }
    }
    // FEATURED abonelik (sponsorlu olanlara)
    if (m.isSponsored) {
      await prisma.subscription.upsert({
        where: { merchantId: created.id }, update: {},
        create: { merchantId: created.id, planCode: "FEATURED" },
      });
      await prisma.adPlacement.create({ data: { merchantId: created.id, slot: "FEED_TOP", countryCode: "TR", weight: 5 } });
    }
  }
  // eslint-disable-next-line no-console
  console.log("Seed tamam:", merchants.length, "merchant");
}

main().finally(() => prisma.$disconnect());
