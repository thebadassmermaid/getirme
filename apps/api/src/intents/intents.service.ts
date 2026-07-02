import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { IntentDTO, IntentStage } from "@getirme/domain";
import { PrismaService } from "../prisma/prisma.service";
import { AnalyticsService } from "../analytics/analytics.service";

/** Teslimat kurgusunun durum sırası. Gerçek sipariş ileride aynı akışa eklenir. */
const STAGES: IntentStage[] = ["SUBMITTED", "PREPARING", "COURIER_ASSIGNED", "EN_ROUTE", "COMPLETED"];

@Injectable()
export class IntentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly analytics: AnalyticsService,
  ) {}

  /** Sepetten bir Intent ("sahte sipariş") oluşturur ve sepeti boşaltır. */
  async submit(userId: string): Promise<IntentDTO> {
    const basket = await this.prisma.basket.findUnique({ where: { userId }, include: { items: true } });
    if (!basket || basket.items.length === 0 || !basket.merchantId) {
      throw new BadRequestException("basket empty");
    }
    const items = await this.prisma.item.findMany({ where: { id: { in: basket.items.map((i) => i.itemId) } } });
    const byId = new Map(items.map((i) => [i.id, i]));
    let total = 0, currency = "TRY";
    const intentItems = basket.items.map((li) => {
      const it = byId.get(li.itemId)!;
      total += it.priceMinor * li.qty; currency = it.currencyCode;
      return { itemId: it.id, nameSnapshot: it.name, priceMinorSnapshot: it.priceMinor, qty: li.qty };
    });

    const intent = await this.prisma.intent.create({
      data: {
        userId, merchantId: basket.merchantId, totalMinor: total, currencyCode: currency,
        status: "SUBMITTED", items: { create: intentItems },
      },
    });
    // sepeti boşalt
    await this.prisma.basketItem.deleteMany({ where: { basketId: basket.id } });
    await this.prisma.basket.update({ where: { id: basket.id }, data: { merchantId: null } });
    void this.analytics.record({ type: "INTENT_SUBMIT", userId, merchantId: intent.merchantId, metadata: { total } });

    return this.toDTO(intent.id);
  }

  /** Durumu bir sonraki teslimat aşamasına ilerletir. COMPLETED'da reveal üretir. */
  async advance(id: string): Promise<IntentDTO> {
    const intent = await this.prisma.intent.findUnique({ where: { id } });
    if (!intent) throw new NotFoundException("intent not found");
    const idx = STAGES.indexOf(intent.status as IntentStage);
    if (idx < STAGES.length - 1) {
      const next = STAGES[idx + 1];
      await this.prisma.intent.update({ where: { id }, data: { status: next } });
      if (next === "COMPLETED") {
        // "biriktirilen" tutarı güncelle (cüzdana dokunulmaz — çünkü sipariş yok)
        await this.prisma.user.update({ where: { id: intent.userId }, data: { savedMinor: { increment: intent.totalMinor } } });
        void this.analytics.record({ type: "REVEAL_VIEW", userId: intent.userId, merchantId: intent.merchantId });
      }
    }
    return this.toDTO(id);
  }

  /** "Gerçekten istiyorum" — yönlendirme/affiliate (ikinci gelir kalemi). */
  async referral(intentId: string): Promise<void> {
    const intent = await this.prisma.intent.findUnique({ where: { id: intentId } });
    if (!intent) throw new NotFoundException("intent not found");
    await this.prisma.referralClick.upsert({
      where: { intentId },
      create: { intentId, merchantId: intent.merchantId, userId: intent.userId, target: `partner://merchant/${intent.merchantId}` },
      update: {},
    });
    void this.analytics.record({ type: "REFERRAL_CLICK", userId: intent.userId, merchantId: intent.merchantId });
  }

  async toDTO(id: string): Promise<IntentDTO> {
    const intent = await this.prisma.intent.findUniqueOrThrow({ where: { id } });
    const dto: IntentDTO = {
      id: intent.id, merchantId: intent.merchantId, status: intent.status as IntentStage,
      total: { amountMinor: intent.totalMinor, currency: intent.currencyCode },
      createdAt: intent.createdAt.toISOString(),
    };
    if (intent.status === "COMPLETED") {
      const [m, user] = await Promise.all([
        this.prisma.merchant.findUnique({ where: { id: intent.merchantId } }),
        this.prisma.user.findUnique({ where: { id: intent.userId } }),
      ]);
      if (m) dto.reveal = {
        merchantName: m.name, phone: m.phone ?? undefined, addressLine: m.addressLine ?? undefined,
        hoursText: m.hoursText ?? undefined,
        savedTotal: { amountMinor: user?.savedMinor ?? intent.totalMinor, currency: intent.currencyCode },
      };
    }
    return dto;
  }
}
