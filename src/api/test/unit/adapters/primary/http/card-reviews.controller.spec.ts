import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createHttpTestApp, TODAY } from './http-test-app.js';

describe('Card review routes', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer());

  const levelOf = async (id: string) => {
    const response = await api().get('/cards').expect(200);
    return response.body.find((card: { id: string }) => card.id === id).level;
  };

  beforeEach(async () => {
    app = await createHttpTestApp();
    await api().post('/cards').send({
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /cards/{cardId}/evaluation', () => {
    it('answers 200 with the evaluation and leaves the card unchanged', async () => {
      const response = await api()
        .post('/cards/card-1/evaluation')
        .send({ measuredValue: 12 })
        .expect(200);

      expect(response.body).toEqual({
        measuredValue: 12,
        threshold: 10,
        comparison: 'AT_MOST',
        deviationRate: 0.2,
        conformity: 'MINOR_DEVIATION',
      });
      expect(await levelOf('card-1')).toBe('LEVEL_1');
    });

    it('answers 404 with a message for an unknown card', async () => {
      const response = await api()
        .post('/cards/unknown/evaluation')
        .send({ measuredValue: 12 })
        .expect(404);

      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it.each([
      ['no measure', {}],
      ['a measure given as a string', { measuredValue: '12' }],
      ['a negative measure', { measuredValue: -1 }],
    ])('answers 400 to %s', async (_, body) => {
      const response = await api()
        .post('/cards/card-1/evaluation')
        .send(body)
        .expect(400);

      expect(response.body).toEqual({ message: expect.any(String) });
    });
  });

  describe('PATCH /cards/{cardId}/review', () => {
    it('answers 200 with the reviewed card and its new level', async () => {
      await api().post('/review-sessions').expect(201);

      const response = await api()
        .patch('/cards/card-1/review')
        .send({ measuredValue: 8 })
        .expect(200);

      expect(response.body).toEqual({
        card: expect.objectContaining({
          id: 'card-1',
          level: 'LEVEL_2',
          lastReviewDate: TODAY,
        }),
        evaluation: expect.objectContaining({
          measuredValue: 8,
          conformity: 'CONFORM',
          deviationRate: 0,
        }),
        previousLevel: 'LEVEL_1',
        waived: false,
      });
      expect(await levelOf('card-1')).toBe('LEVEL_2');
    });

    it('moves a waived card up and keeps the real deviation', async () => {
      await api().post('/review-sessions').expect(201);

      const response = await api()
        .patch('/cards/card-1/review')
        .send({ measuredValue: 13, forceConformity: true })
        .expect(200);

      expect(response.body).toMatchObject({
        card: { level: 'LEVEL_2' },
        evaluation: { conformity: 'MAJOR_DEVIATION', deviationRate: 0.3 },
        waived: true,
      });
    });

    it('answers 400 with a message for a card not proposed in a session', async () => {
      const response = await api()
        .patch('/cards/card-1/review')
        .send({ measuredValue: 8 })
        .expect(400);

      expect(response.body).toEqual({ message: expect.any(String) });
      expect(await levelOf('card-1')).toBe('LEVEL_1');
    });

    it('answers 400 to a second review in the same session', async () => {
      await api().post('/review-sessions').expect(201);
      await api().patch('/cards/card-1/review').send({ measuredValue: 8 });

      await api()
        .patch('/cards/card-1/review')
        .send({ measuredValue: 8 })
        .expect(400);
    });

    it('answers 404 for an unknown card', async () => {
      await api().post('/review-sessions').expect(201);

      await api()
        .patch('/cards/unknown/review')
        .send({ measuredValue: 8 })
        .expect(404);
    });

    it.each([
      ['no measure', {}],
      [
        'a waiver that is not a boolean',
        { measuredValue: 8, forceConformity: 'yes' },
      ],
    ])('answers 400 to a body with %s', async (_, body) => {
      await api().post('/review-sessions').expect(201);

      await api().patch('/cards/card-1/review').send(body).expect(400);
    });
  });
});
