# Getirme — Yazılım Mimarisi

Bu belge, platformun **büyümeye** (çok ülke, çok dikey) göre nasıl tasarlandığını açıklar.

## 1. Tasarım ilkeleri
1. **Genelleştir, özelleştirme.** İş kuralları restorana değil, jenerik ticaret kavramlarına bağlanır: `Merchant` (satıcı), `Category`, `Item`, `Basket`, `Intent`. Restoran, `vertical = FOOD` olan bir merchant'tır.
2. **Para asla float değildir.** Tüm tutarlar tam sayı **minor unit** (kuruş/cent) + `currencyCode` (ISO 4217) olarak taşınır. Formatlama sunum katmanında `Intl.NumberFormat` ile yapılır.
3. **İçerik lokalize edilebilir.** Ad/açıklama gibi metinler `*Translation` tablolarında locale bazında tutulur; istek `locale` başlığına göre çözülür, eksikse ülke varsayılanına düşer.
4. **Coğrafya ilk sınıftır.** `Country` (feature-flag açar/kapar), `Region` (şehir/ilçe ağacı) keşif ve reklam hedeflemesini besler.
5. **Yan etkiler olaya dönüşür.** Görüntüleme, sepete ekleme, intent, reveal ve yönlendirme birer `AnalyticsEvent`'tir — bu, "niyet verisi" gelir ürününün temelidir.

## 2. Katmanlar
```
Mobil (Expo/RN) ──HTTP──> API (NestJS)
      │                      │
 packages/api-client    modüller (merchants, catalog, discovery,
 packages/domain        baskets, intents, ads, analytics, geo)
 packages/config             │
 packages/i18n          Prisma ──> PostgreSQL   Redis (cache/limit)
```
- **domain** paketi API sözleşmesini (DTO tipleri) tanımlar; hem backend hem mobil ondan türetir. Sözleşme tek yerde.
- **api-client** paketi tipli, `country`/`locale` başlıklarını otomatik ekleyen ince bir katmandır; mobil ve (Faz 2) web paneli paylaşır.

## 3. Domain modeli (özet)
| Kavram | Açıklama | Ölçekleme kancası |
|---|---|---|
| `Merchant` | Satıcı (restoran/mağaza) | `vertical` alanı yeni dikey açar |
| `Category` / `Item` | Menü bölümü / ürün | Dikeyden bağımsız |
| `Country` / `Currency` / `Locale` | Coğrafya & para & dil | Yeni ülke = yeni satır + flag |
| `Region` | Şehir/ilçe ağacı | Keşif + reklam hedefleme |
| `Basket` | Sepet | **Tek-merchant kuralı** serviste |
| `Intent` | "Sahte sipariş" (çekirdek) | Durumlar teslimat kurgusu; gerçek siparişe genişler |
| `SponsorshipPlan`/`Subscription`/`AdPlacement` | Sponsorlu vitrin geliri | Slot & ağırlık bazlı |
| `ReferralClick` | Yönlendirme/affiliate geliri | Intent → partner |
| `AnalyticsEvent` | Niyet sinyali (veri ürünü) | Tip bazlı indeks |

## 4. Kritik iş kuralları (nerede yaşar)
- **Tek restoran/merchant sepeti:** `BasketsService.addItem` — sepette farklı merchant varsa `ConflictException`; istemci "sepeti boşalt" onayı gösterir.
- **Teslimat aşamaları:** `IntentsService` intent'i oluşturur, `advance()` durumu ilerletir (SUBMITTED→…→COMPLETED). Mobil bunu animasyonla oynatır; tamamlanınca **reveal + merchant iletişim reklamı** gösterilir.
- **Sponsorlu enjeksiyon:** `DiscoveryService.feed` organik listeye `AdPlacement` ağırlığına göre sponsorlu merchant'ları serpiştirir.
- **Lokalizasyon çözümü:** `LocalizationInterceptor` `Accept-Language`/`x-locale` ve `x-country` başlıklarını okur; servisler çeviriyi ona göre seçer.

## 5. Yeni ülke açmak (örnek)
1. `Currency`, `Locale`, `Country` (isActive=true) satırlarını ekle.
2. `packages/config` içinde ülkeyi ve etkin dikeyleri feature-flag'e ekle.
3. `i18n` paketine yeni locale kaynağını ekle.
4. Merchant onboarding — kod değişmez.

## 6. Yeni dikey açmak (restoran → alışveriş)
1. `Vertical` enum'una değeri ekle (örn. RETAIL).
2. Gerekiyorsa `Item`'a dikeye özel alanları opsiyonel ekle (beden/rent varyantı → `ItemVariant`).
3. `DiscoveryService` filtresine dikeyi ekle; UI aynı bileşenleri kullanır.
Menü/sepet/intent akışı **aynen** çalışır.

## 7. Test & kalite
- Birim testleri servis katmanında (Jest). e2e testleri `apps/api/test`.
- QA sahibi: sözleşme (`packages/domain`) değiştiğinde hem API hem mobil derlemesi kırılır → erken yakalama.
- CI: typecheck → lint → test → build (bkz. `.github/workflows/ci.yml`).

## 8. Bilerek ertelenenler (Faz 2+)
Kimlik doğrulama (şu an anonim `User`), ödeme/faturalama entegrasyonu, gerçek görsel yükleme (S3), push bildirim, web merchant paneli, arama altyapısı (OpenSearch). Şema ve modül sınırları bunları eklemeye hazır bırakıldı.
