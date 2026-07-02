import { Controller, Get } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Controller("geo")
export class GeoController {
  constructor(private readonly prisma: PrismaService) {}
  /** Aktif ülkeler (feature-flag'li) — istemci ülke seçiciyi buradan doldurur. */
  @Get("countries")
  countries() {
    return this.prisma.country.findMany({ where: { isActive: true }, include: { currency: true } });
  }
}
