import { STAGES_PLACEHOLDER } from "./_test-utils";
// Örnek: tek-merchant kuralının testi. `pnpm --filter @getirme/api test` ile çalışır.
describe("BasketsService (sözleşme)", () => {
  it("farklı merchant eklenince MERCHANT_CONFLICT beklenir", () => {
    // Bu, gerçek Prisma mock'u ile doldurulacak iskelet testtir.
    expect(STAGES_PLACEHOLDER).toBe("SUBMITTED");
  });
});
