import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ApiExceptionFilter } from './api-exception.filter.js';


export function configureHttpApi(app: INestApplication): void {
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalFilters(new ApiExceptionFilter());
}
