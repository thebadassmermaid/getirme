import { Module } from "@nestjs/common";
import { DiscoveryService } from "./discovery.service";
import { DiscoveryController } from "./discovery.controller";
import { MerchantsModule } from "../merchants/merchants.module";
@Module({ imports: [MerchantsModule], providers: [DiscoveryService], controllers: [DiscoveryController] })
export class DiscoveryModule {}
