import { Injectable, NotFoundException } from "@nestjs/common";
import type { MerchantDetailDTO, MerchantSummaryDTO } from "@getirme/domain";
import { PrismaService } from "../prisma/prisma.service";
import { AnalyticsService } from "../analytics/analytics.service";
import { pickName } from "../common/i18n.util";

@Injectable()
export class MerchantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly analytics: AnalyticsService,
  ) {}

  async detail(slug: string, locale: string, country: string): Promise<MerchantDetailDTO> {
    const m = await this.prisma.merchant.findUnique({
      where: { slug },
      include: {
        media: { orderBy: { sort: "asc" } },
        translations: true,
        categories: {
          orderBy: { sort: "asc" },
          include: {
            translations: true,
            items: { include: { translations: true } },
          },
        },
      },
    });
    if (!m) throw new NotFoundException("merchant not found");

    void this.analytics.record({ type: "MERCHANT_VIEW", merchantId: m.id, countryCode: country });

    return {
      id: m.id, slug: m.slug, vertical: m.vertical, isSponsored: m.isSponsored,
      name: pickName(m.name, m.translations, locale),
      tagline: m.tagline ?? undefined,
      rating: m.rating, ratingCount: m.ratingCount, categoryLabel: m.vertical,
      themeKey: m.themeKey, countryCode: m.countryCode,
      phone: m.phone ?? undefined, addressLine: m.addressLine ?? undefined, hoursText: m.hoursText ?? undefined,
      media: m.media.map((p) => ({ url: p.url ?? undefined, placeholderEmoji: p.placeholderEmoji ?? undefined, label: p.label ?? undefined })),
      menu: m.categories.map((c) => ({
        id: c.id,
        name: pickName(c.name, c.translations, locale),
        items: c.items.map((it) => ({
          id: it.id,
          name: pickName(it.name, it.translations, locale),
          description: it.description ?? undefined,
          price: { amountMinor: it.priceMinor, currency: it.currencyCode },
          imageUrl: it.imageUrl ?? undefined,
          placeholderEmoji: it.placeholderEmoji ?? undefined,
          isAvailable: it.isAvailable,
        })),
      })),
    };
  }

  toSummary(m: {
    id: string; slug: string; vertical: any; name: string; tagline: string | null;
    rating: number; ratingCount: number; themeKey: string; isSponsored: boolean; countryCode: string;
    translations: { locale: string; name: string | null }[];
  }, locale: string): MerchantSummaryDTO {
    return {
      id: m.id, slug: m.slug, vertical: m.vertical,
      name: pickName(m.name, m.translations, locale),
      tagline: m.tagline ?? undefined,
      rating: m.rating, ratingCount: m.ratingCount, categoryLabel: m.vertical,
      themeKey: m.themeKey, isSponsored: m.isSponsored, countryCode: m.countryCode,
    };
  }
}
