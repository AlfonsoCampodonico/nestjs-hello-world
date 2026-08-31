import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

import { APP_VERSION } from './version.js';

/**
 * Builds the OpenAPI document. Shared by the bootstrap (which serves it) and
 * the e2e suite (which asserts it stays complete).
 */
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Hello from Laravel Cloud')
    .setDescription(
      'A minimal NestJS service, deployed on Laravel Cloud. The request and ' +
        'response shapes below are the DTO classes in `src/`, so this document ' +
        'never drifts from the code.',
    )
    .setVersion(APP_VERSION)
    .addTag('system', 'Welcome and health endpoints')
    .addTag('greetings', 'Create and read greetings')
    .build();

  return SwaggerModule.createDocument(app, config);
}
