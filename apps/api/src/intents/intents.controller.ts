import { Controller, HttpCode, Param, Post } from "@nestjs/common";
import { IntentsService } from "./intents.service";
import { UsersService } from "../users/users.service";
import { Country, Locale, UserId } from "../common/request-context";

@Controller("intents")
export class IntentsController {
  constructor(private readonly intents: IntentsService, private readonly users: UsersService) {}

  @Post()
  async submit(@UserId() uid: string, @Country() c: string, @Locale() l: string) {
    await this.users.ensure(uid, c, l);
    return this.intents.submit(uid);
  }
  @Post(":id/advance")
  advance(@Param("id") id: string) { return this.intents.advance(id); }

  @Post(":id/referral")
  @HttpCode(204)
  referral(@Param("id") id: string) { return this.intents.referral(id); }
}
