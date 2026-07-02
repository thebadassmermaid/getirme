import { createParamDecorator, ExecutionContext, BadRequestException } from "@nestjs/common";
import { DEFAULTS } from "../config";

/** İstek başlıklarından coğrafya/dil/kullanıcı bağlamını çıkarır. */
export const Country = createParamDecorator((_d, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest();
  return (req.headers["x-country"] as string)?.toUpperCase() || DEFAULTS.country;
});
export const Locale = createParamDecorator((_d, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest();
  return (req.headers["x-locale"] as string) || DEFAULTS.locale;
});
export const UserId = createParamDecorator((_d, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest();
  const id = req.headers["x-user-id"] as string;
  if (!id) throw new BadRequestException("x-user-id header required");
  return id;
});
