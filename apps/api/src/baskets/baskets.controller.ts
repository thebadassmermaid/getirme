import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from "@nestjs/common";
import { BasketsService } from "./baskets.service";
import { UsersService } from "../users/users.service";
import { AddItemDto, SetQtyDto } from "./dto";
import { Country, Locale, UserId } from "../common/request-context";

@Controller("baskets/me")
export class BasketsController {
  constructor(private readonly baskets: BasketsService, private readonly users: UsersService) {}

  @Get()
  async get(@UserId() uid: string, @Country() c: string, @Locale() l: string) {
    await this.users.ensure(uid, c, l);
    return this.baskets.toDTO(uid);
  }
  @Post("items")
  async add(@UserId() uid: string, @Country() c: string, @Locale() l: string, @Body() dto: AddItemDto) {
    await this.users.ensure(uid, c, l);
    return this.baskets.addItem(uid, dto.itemId, dto.qty);
  }
  @Patch("items/:itemId")
  setQty(@UserId() uid: string, @Param("itemId") itemId: string, @Body() dto: SetQtyDto) {
    return this.baskets.setQty(uid, itemId, dto.qty);
  }
  @Delete()
  @HttpCode(204)
  clear(@UserId() uid: string) { return this.baskets.clear(uid); }
}
