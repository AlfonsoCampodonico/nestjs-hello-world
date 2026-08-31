import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module.js';
import { createOpenApiDocument } from './openapi.js';
import { createValidationPipe } from './validation.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(createValidationPipe());

  SwaggerModule.setup('docs', app, createOpenApiDocument(app), {
    jsonDocumentUrl: 'openapi.json',
    customSiteTitle: 'Hello from Laravel Cloud',
  });

  // No host argument, deliberately. The reflex is `listen(port, '0.0.0.0')`,
  // and that is the one binding that breaks on Laravel Cloud: the platform
  // health probe reaches the container over IPv6 while the in-pod proxy uses
  // the IPv4 loopback, so the app has to answer on both families, and 0.0.0.0
  // is IPv4-only. Given no host, Node binds `::` dual-stack and serves both.
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
