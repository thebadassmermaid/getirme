# Getirme

> Sipariş ver, getirme. — Kullanıcıların gerçek restoran/mağaza menülerine bakıp "sipariş verdiği" ama hiçbir teslimatın oluşmadığı; dürtüyü satın almadan boşaltan bir keşif ve rahatlama platformu.

Bu depo, tek dosyalık prototipin **büyümeye hazır** (çok ülke, çok dikey: restoran → alışveriş) bir yazılım mimarisine taşınmış halidir.

## Neden bu mimari?
- **Çok dikey (multi-vertical):** Çekirdek varlık `Restaurant` değil **`Merchant`** + `vertical` (FOOD, RETAIL, GROCERY, SERVICE). Menü/ürün jeneriktir (`Category` + `Item`), böylece restorandan alışverişe geçiş şema değiştirmeden mümkün.
- **Çok ülke (multi-country):** `Country` / `Currency` / `Locale` ilk sınıf varlıklar. Para birer **minor unit + ISO kod** olarak tutulur (kuruş/cent). İçerik `*Translation` tablolarıyla çok dilli.
- **Çekirdek domain = Intent:** Sahte sipariş bir `Intent` nesnesidir; teslimat aşamaları (SUBMITTED → PREPARING → COURIER_ASSIGNED → EN_ROUTE → COMPLETED) durum olarak modellenir. Gerçek sipariş/affiliate ileride aynı modele eklenir.
- **Gelir modeli şemada:** `SponsorshipPlan` / `Subscription` / `AdPlacement` (sponsorlu vitrin), `ReferralClick` (yönlendirme/affiliate), `AnalyticsEvent` (niyet verisi ürünü).

## Monorepo yapısı
```
getirme/
├── apps/
│   ├── api/       NestJS + Prisma/PostgreSQL — modüler backend
│   └── mobile/    Expo / React Native — tüketici uygulaması
├── packages/
│   ├── domain/    Paylaşılan tipler + para/vertical yardımcıları (API sözleşmesi)
│   ├── config/    Ülke, para birimi, locale, feature-flag sabitleri
│   ├── api-client/Tipli API istemcisi (mobil + ileride web paneli paylaşır)
│   └── i18n/      Çeviri kaynakları (tr/en) + t() yardımcıları
├── docs/ARCHITECTURE.md
└── docker-compose.yml, turbo.json, .github/workflows/ci.yml
```
Web restoran paneli (Next.js) **Faz 2**'ye planlıdır; `packages/api-client` ve `packages/domain` onu da besleyecek şekilde tasarlandı.

## Teknoloji
- **Backend:** Node.js + **NestJS** (modüler, DI, DDD dostu), **Prisma** ORM, **PostgreSQL**, Redis (cache/oran sınırlama).
- **Mobil:** **React Native (Expo)**, expo-router, i18next, tipli API client.
- **Araçlar:** pnpm workspaces + **Turborepo**, TypeScript her yerde, Jest, GitHub Actions CI, Docker Compose (yerel PG+Redis).

## Hızlı başlangıç
```bash
pnpm install
cp .env.example .env
pnpm docker:up            # postgres + redis
pnpm db:generate          # prisma client
pnpm db:migrate           # şema -> veritabanı
pnpm db:seed              # örnek ülke/merchant/menü verisi
pnpm --filter @getirme/api dev      # API :4000
pnpm --filter @getirme/mobile dev   # Expo
```

## Ölçekleme yol haritası (özet)
1. **Faz 1 (bu depo):** TR, FOOD dikeyi, mobil MVP, elle merchant onboarding.
2. **Faz 2:** Web merchant paneli (self-servis), sponsorluk faturalama, affiliate entegrasyonu.
3. **Faz 3:** İkinci ülke (yeni `Country` + `Currency` + `Locale`, feature-flag ile açılır), RETAIL dikeyi.

Ayrıntı için `docs/ARCHITECTURE.md`.
