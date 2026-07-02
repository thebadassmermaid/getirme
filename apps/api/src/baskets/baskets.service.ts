import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import type { BasketDTO } from "@getirme/domain";
import { PrismaService } from "../prisma/prisma.service";
import { AnalyticsService } from "../analytics/analytics.service";

@Injectable()
export class BasketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly analytics: AnalyticsService,
  ) {}

  private getOrCreate(userId: string) {
    return this.prisma.basket.upsert({
      where: { userId }, create: { userId }, update: {}, include: { items: true },
    });
  }

  /** TEK-MERCHANT KURALI: farklı merchant'tan ürün eklenince 409 döner. */
  async addItem(userId: string, itemId: string, qty: number): Promise<BasketDTO> {
    const item = await this.prisma.item.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException("item not found");
    const basket = await this.getOrCreate(userId);

    if (basket.merchantId && basket.merchantId !== item.merchantId) {
      throw new ConflictException({
        code: "MERCHANT_CONFLICT",
        currentMerchantId: basket.merchantId,
        newMerchantId: item.merchantId,
        message: "Sepette başka bir merchant var. Önce sepeti boşalt.",
      });
    }

    const existing = basket.items.find((i) => i.itemId === itemId);
    if (existing) {
      await this.prisma.basketItem.update({ where: { id: existing.id }, data: { qty: existing.qty + qty } });
    } else {
      await this.prisma.basketItem.create({ data: { basketId: basket.id, itemId, qty } });
    }
    if (!basket.merchantId) {
      await this.prisma.basket.update({ where: { id: basket.id }, data: { merchantId: item.merchantId } });
    }
    void this.analytics.record({ type: "ITEM_ADD", userId, merchantId: item.merchantId, itemId });
    return this.toDTO(userId);
  }

  async setQty(userId: string, itemId: string, qty: number): Promise<BasketDTO> {
    const basket = await this.getOrCreate(userId);
    const line = basket.items.find((i) => i.itemId === itemId);
    if (line) {
      if (qty <= 0) await this.prisma.basketItem.delete({ where: { id: line.id } });
      else await this.prisma.basketItem.update({ where: { id: line.id }, data: { qty } });
    }
    const remaining = await this.prisma.basketItem.count({ where: { basketId: basket.id } });
    if (remaining === 0) await this.prisma.basket.update({ where: { id: basket.id }, data: { merchantId: null } });
    return this.toDTO(userId);
  }

  async clear(userId: string): Promise<void> {
    const basket = await this.getOrCreate(userId);
    await this.prisma.basketItem.deleteMany({ where: { basketId: basket.id } });
    await this.prisma.basket.update({ where: { id: basket.id }, data: { merchantId: null } });
  }

  async toDTO(userId: string): Promise<BasketDTO> {
    const basket = await this.getOrCreate(userId);
    const items = await this.prisma.basketItem.findMany({ where: { basketId: basket.id } });
    const itemRows = await this.prisma.item.findMany({ where: { id: { in: items.map((i) => i.itemId) } } });
    const byId = new Map(itemRows.map((i) => [i.id, i]));
    let currency = "TRY", sum = 0;
    const lines = items.map((li) => {
      const it = byId.get(li.itemId)!;
      currency = it.currencyCode; sum += it.priceMinor * li.qty;
      return { id: li.id, itemId: li.itemId, name: it.name, unitPrice: { amountMinor: it.priceMinor, currency: it.currencyCode }, qty: li.qty };
    });
    return { id: basket.id, merchantId: basket.merchantId ?? undefined, items: lines, total: lines.length ? { amountMinor: sum, currency } : null };
  }
}
