import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.enableCors();
  await app.listen(Number(process.env.API_PORT ?? 4000));
  // eslint-disable-next-line no-console
  console.log(`Getirme API :${process.env.API_PORT ?? 4000}`);
}
bootstrap();
