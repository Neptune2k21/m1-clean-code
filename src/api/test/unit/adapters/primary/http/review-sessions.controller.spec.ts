import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createHttpTestApp, TODAY } from './http-test-app.js';

describe('POST /review-sessions', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer());

  beforeEach(async () => {
    app = await createHttpTestApp();
    await api().post('/cards').send({
      module: 'src/order/OrderService.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  it('starts today when the request has no body', async () => {
    const response = await api().post('/review-sessions').expect(201);

    expect(response.body.date).toBe(TODAY);
    expect(response.body.cards).toEqual([
      expect.objectContaining({ id: 'card-1', level: 'LEVEL_1' }),
    ]);
  });

  it.each([{}, { date: null }])(
    'starts today for the body %j',
    async (body) => {
      const response = await api().post('/review-sessions').send(body);

      expect(response.status).toBe(201);
      expect(response.body.date).toBe(TODAY);
    },
  );

  it('starts on the date given in the body', async () => {
    const response = await api()
      .post('/review-sessions')
      .send({ date: '2026-02-01' })
      .expect(201);

    expect(response.body.date).toBe('2026-02-01');
  });

  it('answers 400 to a date that is not a string', async () => {
    await api().post('/review-sessions').send({ date: 20260201 }).expect(400);
  });
});
