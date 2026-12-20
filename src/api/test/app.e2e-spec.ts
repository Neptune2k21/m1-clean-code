import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureHttpApi } from '../src/adapters/primary/http/configure-http-api.js';
import { AppModule } from '../src/app.module.js';

import { expectSwaggerResponse } from './helpers/swagger-response.js';

describe('API wired by the composition root', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureHttpApi(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('serves the metrics', async () => {
    const response = await api().get('/metrics').expect(200);

    expect(response.body).toHaveLength(5);
    expectSwaggerResponse('get', '/metrics', response);
  });

  it('starts with the seed cards of the default user', async () => {
    const response = await api().get('/cards').expect(200);

    expect(response.body).toHaveLength(5);
    expectSwaggerResponse('get', '/cards', response);
  });

  it('creates a card with a UUID and lists it', async () => {
    const created = await api()
      .post('/cards')
      .send({ module: 'src/new.ts', metric: 'TEST_COVERAGE', threshold: 80 })
      .expect(201);

    expectSwaggerResponse('post', '/cards', created);
    expect(created.body.id).toMatch(/^[0-9a-f-]{36}$/);
    const listed = await api().get('/cards').expect(200);
    expect(listed.body).toContainEqual(created.body);
  });

  it('reviews a card proposed in the session of the day', async () => {
    const session = await api().post('/review-sessions').expect(201);
    expectSwaggerResponse('post', '/review-sessions', session);
    const [card] = session.body.cards;

    const evaluation = await api()
      .post(`/cards/${card.id}/evaluation`)
      .send({ measuredValue: 0 })
      .expect(200);
    expectSwaggerResponse('post', '/cards/{cardId}/evaluation', evaluation);
    const review = await api()
      .patch(`/cards/${card.id}/review`)
      .send({ measuredValue: 0, forceConformity: true })
      .expect(200);

    expectSwaggerResponse('patch', '/cards/{cardId}/review', review);
    expect(review.body).toMatchObject({
      previousLevel: card.level,
      waived: true,
      card: { lastReviewDate: session.body.date },
    });
    const conflict = await api().post('/review-sessions').expect(409);
    expectSwaggerResponse('post', '/review-sessions', conflict);
  });

  it('rejects a card with a zero threshold', async () => {
    const response = await api()
      .post('/cards')
      .send({ module: 'src/clock.ts', metric: 'TEST_COVERAGE', threshold: 0 })
      .expect(400);

    expectSwaggerResponse('post', '/cards', response);
  });

  it('rejects a negative evaluation measure', async () => {
    const {
      body: [card],
    } = await api().get('/cards').expect(200);
    const response = await api()
      .post(`/cards/${card.id}/evaluation`)
      .send({ measuredValue: -1 })
      .expect(400);

    expectSwaggerResponse('post', '/cards/{cardId}/evaluation', response);
  });

  it('rejects a review for a card outside the current session', async () => {
    const {
      body: [card],
    } = await api().get('/cards').expect(200);
    const response = await api()
      .patch(`/cards/${card.id}/review`)
      .send({ measuredValue: 5 })
      .expect(400);

    expectSwaggerResponse('patch', '/cards/{cardId}/review', response);
  });

  it('returns 404 for evaluation and review of an unknown UUID', async () => {
    const unknownId = randomUUID();
    await api().post('/review-sessions').expect(201);

    const evaluation = await api()
      .post(`/cards/${unknownId}/evaluation`)
      .send({ measuredValue: 5 })
      .expect(404);
    expectSwaggerResponse('post', '/cards/{cardId}/evaluation', evaluation);

    const review = await api()
      .patch(`/cards/${unknownId}/review`)
      .send({ measuredValue: 5 })
      .expect(404);
    expectSwaggerResponse('patch', '/cards/{cardId}/review', review);
  });

  it('answers a request from another origin', async () => {
    const response = await api()
      .get('/metrics')
      .set('Origin', 'http://examiner.example')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBe('*');
  });

  it('accepts the preflight of a PATCH from another origin', async () => {
    const response = await api()
      .options('/cards/any/review')
      .set('Origin', 'http://examiner.example')
      .set('Access-Control-Request-Method', 'PATCH')
      .set('Access-Control-Request-Headers', 'Content-Type');

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-methods']).toContain('PATCH');
  });
});
