import type { Money } from "./money";
import type { Vertical } from "./vertical";

export interface MediaDTO { url?: string; placeholderEmoji?: string; label?: string; }

export interface MerchantSummaryDTO {
  id: string; slug: string; vertical: Vertical; name: string; tagline?: string;
  rating: number; ratingCount: number; categoryLabel: string;
  themeKey: string; isSponsored: boolean; countryCode: string;
}
export interface MerchantDetailDTO extends MerchantSummaryDTO {
  phone?: string; addressLine?: string; hoursText?: string;
  media: MediaDTO[]; menu: CategoryDTO[];
}
export interface CategoryDTO { id: string; name: string; items: ItemDTO[]; }
export interface ItemDTO {
  id: string; name: string; description?: string; price: Money;
  imageUrl?: string; placeholderEmoji?: string; isAvailable: boolean;
}

export interface BasketDTO { id: string; merchantId?: string; items: BasketItemDTO[]; total: Money | null; }
export interface BasketItemDTO { id: string; itemId: string; name: string; unitPrice: Money; qty: number; }

export const INTENT_STAGES = ["SUBMITTED","PREPARING","COURIER_ASSIGNED","EN_ROUTE","COMPLETED"] as const;
export type IntentStage = (typeof INTENT_STAGES)[number];
export interface IntentDTO {
  id: string; merchantId: string; status: IntentStage; total: Money; createdAt: string;
  /** COMPLETED sonrası gösterilen "gerçekten istersen" reklam bilgisi. */
  reveal?: { merchantName: string; phone?: string; addressLine?: string; hoursText?: string; savedTotal: Money; };
}

export interface Paginated<T> { items: T[]; nextCursor?: string; }
