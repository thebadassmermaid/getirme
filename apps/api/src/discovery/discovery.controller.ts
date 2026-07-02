import { Controller, Get, Query } from "@nestjs/common";
import type { Vertical } from "@getirme/domain";
import { DiscoveryService } from "./discovery.service";
import { Country, Locale } from "../common/request-context";

@Controller("discovery")
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}
  @Get("feed")
  feed(
    @Country() country: string, @Locale() locale: string,
    @Query("vertical") vertical?: Vertical,
    @Query("category") category?: string,
    @Query("cursor") cursor?: string,
  ) {
    return this.discovery.feed({ country, locale, vertical, category, cursor });
  }
}
