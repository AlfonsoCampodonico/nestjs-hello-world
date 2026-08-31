import { INestApplication } from '@nestjs/common';
import { OpenAPIObject } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module.js';
import { createOpenApiDocument } from '../src/openapi.js';
import { APP_VERSION } from '../src/version.js';

/**
 * The spec is generated from the decorators, so it can silently lose a path or
 * a schema when a controller is refactored. These assertions fail when it does.
 */
describe('OpenAPI document', () => {
  let app: INestApplication;
  let document: OpenAPIObject;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    document = createOpenApiDocument(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('carries the service metadata', () => {
    expect(document.info.title).toBe('Hello from Laravel Cloud');
    expect(document.info.version).toBe(APP_VERSION);
  });

  it.each([
    ['/', 'get'],
    ['/health', 'get'],
    ['/api/v1/greetings', 'get'],
    ['/api/v1/greetings', 'post'],
    ['/api/v1/greetings/{id}', 'get'],
  ])('documents %s %s', (path, method) => {
    expect(document.paths[path]?.[method as 'get' | 'post']).toBeDefined();
  });

  it('leaves the ReDoc page out of the spec', () => {
    expect(document.paths['/redoc']).toBeUndefined();
  });

  it('gives every operation a summary and a tag', () => {
    for (const [path, item] of Object.entries(document.paths)) {
      for (const [method, operation] of Object.entries(item)) {
        if (typeof operation !== 'object' || operation === null || !('responses' in operation)) {
          continue;
        }

        expect(`${method} ${path}: ${operation.summary ?? ''}`).not.toMatch(/: $/);
        expect(operation.tags?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it('names the response schemas', () => {
    expect(Object.keys(document.components?.schemas ?? {}).sort()).toEqual([
      'CreateGreetingDto',
      'ErrorResponseDto',
      'GreetingDto',
      'HealthDto',
      'WelcomeDto',
    ]);
  });

  it('documents the 404 on a single greeting', () => {
    const responses = document.paths['/api/v1/greetings/{id}']?.get?.responses ?? {};

    expect(responses['404']).toBeDefined();
  });

  it('documents the 400 on create', () => {
    const responses = document.paths['/api/v1/greetings']?.post?.responses ?? {};

    expect(responses['400']).toBeDefined();
  });
});
