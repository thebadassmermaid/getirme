import { Controller, Get, Param } from "@nestjs/common";
import { MerchantsService } from "./merchants.service";
import { Country, Locale } from "../common/request-context";

@Controller("merchants")
export class MerchantsController {
  constructor(private readonly merchants: MerchantsService) {}
  @Get(":slug")
  detail(@Param("slug") slug: string, @Locale() locale: string, @Country() country: string) {
    return this.merchants.detail(slug, locale, country);
  }
}
