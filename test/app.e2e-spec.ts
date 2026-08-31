import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { SwaggerModule } from '@nestjs/swagger';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';
import { createOpenApiDocument } from '../src/openapi.js';
import { createValidationPipe } from '../src/validation.js';
import { APP_NAME, APP_VERSION } from '../src/version.js';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    SwaggerModule.setup('docs', app, createOpenApiDocument(app), {
      jsonDocumentUrl: 'openapi.json',
    });

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('system', () => {
    it('GET / returns the welcome payload', async () => {
      const response = await request(app.getHttpServer()).get('/').expect(200);

      expect(response.body).toEqual({
        message: 'Hello from Laravel Cloud 👋',
        service: APP_NAME,
        version: APP_VERSION,
        docs: '/docs',
      });
    });

    it('GET /health returns ok', async () => {
      const response = await request(app.getHttpServer()).get('/health').expect(200);

      expect(response.body).toEqual({ status: 'ok', version: APP_VERSION });
    });
  });

  describe('greetings', () => {
    it('GET /api/v1/greetings lists the seeded greeting', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/greetings').expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({
        id: 1,
        message: 'Hello from Laravel Cloud 👋',
        language: 'en',
      });
      expect(typeof response.body[0].createdAt).toBe('string');
    });

    it('POST /api/v1/greetings creates one and returns 201', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/greetings')
        .send({ message: 'Bonjour depuis Laravel Cloud', language: 'fr' })
        .expect(201);

      expect(response.body).toMatchObject({
        id: 2,
        message: 'Bonjour depuis Laravel Cloud',
        language: 'fr',
      });

      await request(app.getHttpServer())
        .get('/api/v1/greetings')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(2);
        });
    });

    it('POST defaults the language to en', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/greetings')
        .send({ message: 'Hola' })
        .expect(201);

      expect(response.body.language).toBe('en');
    });

    it('POST rejects an empty message with 400', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/greetings')
        .send({ message: '' })
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([expect.stringContaining('message')]),
      );
    });

    it('POST rejects an unknown field with 400', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/greetings')
        .send({ message: 'Hola', shout: true })
        .expect(400);
    });

    it('POST rejects a message over 280 characters with 400', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/greetings')
        .send({ message: 'a'.repeat(281) })
        .expect(400);
    });

    it('GET /api/v1/greetings/:id returns the greeting', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/greetings/1').expect(200);

      expect(response.body.id).toBe(1);
    });

    it('GET /api/v1/greetings/:id returns 404 for an unknown id', async () => {
      const response = await request(app.getHttpServer()).get('/api/v1/greetings/42').expect(404);

      expect(response.body).toMatchObject({
        statusCode: 404,
        message: 'Greeting 42 not found',
      });
    });

    it('GET /api/v1/greetings/:id returns 400 for a non-numeric id', async () => {
      await request(app.getHttpServer()).get('/api/v1/greetings/abc').expect(400);
    });
  });

  describe('docs', () => {
    it('serves Swagger UI at /docs', async () => {
      await request(app.getHttpServer()).get('/docs').expect(200);
    });

    it('serves ReDoc at /redoc pointing at the spec', async () => {
      const response = await request(app.getHttpServer())
        .get('/redoc')
        .expect(200)
        .expect('Content-Type', /html/);

      expect(response.text).toContain('spec-url="/openapi.json"');
    });

    it('serves the raw spec at /openapi.json', async () => {
      const response = await request(app.getHttpServer()).get('/openapi.json').expect(200);

      expect(response.body.info.version).toBe(APP_VERSION);
    });
  });
});
