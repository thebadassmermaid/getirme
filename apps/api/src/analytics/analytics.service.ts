import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

/** Niyet sinyallerini kaydeder — "niyet verisi" gelir ürününün temeli. */
@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}
  record(e: {
    type: "MERCHANT_VIEW" | "ITEM_ADD" | "INTENT_SUBMIT" | "REVEAL_VIEW" | "REFERRAL_CLICK";
    userId?: string; merchantId?: string; itemId?: string; countryCode?: string;
    metadata?: Record<string, unknown>;
  }) {
    return this.prisma.analyticsEvent.create({ data: { ...e, metadata: e.metadata ?? {} } });
  }
}
