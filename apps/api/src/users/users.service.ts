import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

/** Anonim kullanıcı: istemci bir x-user-id üretir, ilk istekte satır oluşur. */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  ensure(id: string, countryCode: string, locale: string) {
    return this.prisma.user.upsert({
      where: { id },
      create: { id, countryCode, locale },
      update: {},
    });
  }
}
