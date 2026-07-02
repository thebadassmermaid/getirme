import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { UsersModule } from "./users/users.module";
import { MerchantsModule } from "./merchants/merchants.module";
import { DiscoveryModule } from "./discovery/discovery.module";
import { BasketsModule } from "./baskets/baskets.module";
import { IntentsModule } from "./intents/intents.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { GeoModule } from "./geo/geo.module";

@Module({
  imports: [
    PrismaModule,
    AnalyticsModule,
    UsersModule,
    MerchantsModule,
    DiscoveryModule,
    BasketsModule,
    IntentsModule,
    GeoModule,
  ],
})
export class AppModule {}
