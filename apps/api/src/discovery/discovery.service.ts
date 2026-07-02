import { Injectable } from "@nestjs/common";
import type { MerchantSummaryDTO, Paginated, Vertical } from "@getirme/domain";
import { PrismaService } from "../prisma/prisma.service";
import { MerchantsService } from "../merchants/merchants.service";

const PAGE = 12;

/** Keşif akışı: ülkeye/dikeye göre organik liste + sponsorlu enjeksiyon. */
@Injectable()
export class DiscoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly merchants: MerchantsService,
  ) {}

  async feed(opts: {
    country: string; locale: string; vertical?: Vertical; category?: string; cursor?: string;
  }): Promise<Paginated<MerchantSummaryDTO>> {
    const where: any = { countryCode: opts.country, status: "ACTIVE" };
    if (opts.vertical) where.vertical = opts.vertical;
    if (opts.category) where.categories = { some: { name: opts.category } };

    const rows = await this.prisma.merchant.findMany({
      where,
      include: { translations: true },
      orderBy: [{ isSponsored: "desc" }, { rating: "desc" }, { id: "asc" }],
      take: PAGE + 1,
      ...(opts.cursor ? { skip: 1, cursor: { id: opts.cursor } } : {}),
    });

    const hasMore = rows.length > PAGE;
    const page = rows.slice(0, PAGE);
    return {
      items: page.map((m) => this.merchants.toSummary(m, opts.locale)),
      nextCursor: hasMore ? page[page.length - 1].id : undefined,
    };
  }
}
