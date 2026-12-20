import { NestFactory } from '@nestjs/core';
import { configureHttpApi } from './adapters/primary/http/configure-http-api.js';
import { AppModule } from './app.module.js';

const DEFAULT_PORT = 8080;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureHttpApi(app);
  await app.listen(process.env.PORT ?? DEFAULT_PORT);
}
await bootstrap();
