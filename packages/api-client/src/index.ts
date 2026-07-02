import type {
  MerchantSummaryDTO, MerchantDetailDTO, BasketDTO, IntentDTO, Paginated, Vertical,
} from "@getirme/domain";

export interface ClientOptions {
  baseUrl: string;
  country: string;   // x-country
  locale: string;    // x-locale
  getUserId?: () => string | undefined; // anon kullanıcı kimliği
}

/**
 * Tipli, ince API istemcisi. country/locale başlıklarını otomatik ekler.
 * Mobil ve (Faz 2) web merchant paneli aynı istemciyi paylaşır.
 */
export class GetirmeClient {
  constructor(private readonly o: ClientOptions) {}

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(this.o.baseUrl + path, {
      ...init,
      headers: {
        "content-type": "application/json",
        "x-country": this.o.country,
        "x-locale": this.o.locale,
        ...(this.o.getUserId?.() ? { "x-user-id": this.o.getUserId()! } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) throw new ApiError(res.status, await res.text());
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  }

  discover(params: { vertical?: Vertical; category?: string; cursor?: string } = {}) {
    const q = new URLSearchParams(params as Record<string, string>).toString();
    return this.req<Paginated<MerchantSummaryDTO>>(`/discovery/feed?${q}`);
  }
  merchant(slug: string) { return this.req<MerchantDetailDTO>(`/merchants/${slug}`); }

  getBasket() { return this.req<BasketDTO>(`/baskets/me`); }
  addToBasket(itemId: string, qty = 1) {
    return this.req<BasketDTO>(`/baskets/me/items`, { method: "POST", body: JSON.stringify({ itemId, qty }) });
  }
  setQty(itemId: string, qty: number) {
    return this.req<BasketDTO>(`/baskets/me/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ qty }) });
  }
  clearBasket() { return this.req<void>(`/baskets/me`, { method: "DELETE" }); }

  submitIntent() { return this.req<IntentDTO>(`/intents`, { method: "POST" }); }
  advanceIntent(id: string) { return this.req<IntentDTO>(`/intents/${id}/advance`, { method: "POST" }); }
  trackReferral(intentId: string) {
    return this.req<void>(`/intents/${intentId}/referral`, { method: "POST" });
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = "ApiError"; }
  get isMerchantConflict() { return this.status === 409; } // tek-merchant sepeti kuralı
}
