import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createHttpTestApp } from './http-test-app.js';

const validCard = {
  module: 'src/order/OrderService.ts',
  metric: 'CYCLOMATIC_COMPLEXITY',
  threshold: 10,
};

describe('Cards routes', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer());

  beforeEach(async () => {
    app = await createHttpTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /cards', () => {
    it('creates a level 1 card and answers 201 with it', async () => {
      const response = await api()
        .post('/cards')
        .send({ ...validCard, tags: ['back', ' domain '] })
        .expect(201);

      expect(response.body).toEqual({
        id: 'card-1',
        module: 'src/order/OrderService.ts',
        metric: 'CYCLOMATIC_COMPLEXITY',
        threshold: 10,
        tags: ['back', 'domain'],
        level: 'LEVEL_1',
        lastReviewDate: null,
      });
    });

    it.each([undefined, null])(
      'creates a card without tags when tags is %s',
      async (tags) => {
        const response = await api()
          .post('/cards')
          .send({ ...validCard, tags })
          .expect(201);

        expect(response.body.tags).toEqual([]);
      },
    );

    it('ignores fields that are not part of the contract', async () => {
      const response = await api()
        .post('/cards')
        .send({ ...validCard, level: 'LEVEL_6', id: 'chosen' })
        .expect(201);

      expect(response.body).toMatchObject({ id: 'card-1', level: 'LEVEL_1' });
    });

    it.each([
      ['a blank module', { module: '  ' }],
      ['an unknown metric', { metric: 'FILE_LENGTH' }],
      ['a zero threshold', { threshold: 0 }],
      ['a blank tag', { tags: ['back', ' '] }],
    ])('answers 400 with a message to a card with %s', async (_, invalid) => {
      const response = await api()
        .post('/cards')
        .send({ ...validCard, ...invalid })
        .expect(400);

      expect(response.body).toEqual({ message: expect.any(String) });
      expect(response.body.message).not.toBe('');
    });

    it('answers 400 with a single message to a malformed body', async () => {
      const response = await api()
        .post('/cards')
        .send({ metric: 3 })
        .expect(400);

      expect(response.body).toEqual({ message: expect.any(String) });
      expect(response.body.message).toContain('module');
      expect(response.body.message).toContain('metric');
    });

    it('answers 400 with a message to invalid JSON', async () => {
      const response = await api()
        .post('/cards')
        .set('Content-Type', 'application/json')
        .send('{ "module": ')
        .expect(400);

      expect(response.body).toEqual({ message: expect.any(String) });
    });

    it.each([
      ['no module', { module: undefined }],
      ['a module that is not a string', { module: 42 }],
      ['no metric', { metric: undefined }],
      ['no threshold', { threshold: undefined }],
      ['a threshold given as a string', { threshold: '10' }],
      ['tags that are not a list', { tags: 'back' }],
      ['a tag that is not a string', { tags: ['back', 3] }],
    ])('answers 400 to a body with %s', async (_, invalid) => {
      await api()
        .post('/cards')
        .send({ ...validCard, ...invalid })
        .expect(400);
    });
  });

  describe('GET /cards', () => {
    beforeEach(async () => {
      for (const tags of [['back'], ['front'], []]) {
        await api()
          .post('/cards')
          .send({ ...validCard, tags });
      }
    });

    const listedIds = async (query: string) => {
      const response = await api().get(`/cards${query}`).expect(200);
      return response.body.map((card: { id: string }) => card.id);
    };

    it('lists every card without a tag filter', async () => {
      expect(await listedIds('')).toEqual(['card-1', 'card-2', 'card-3']);
    });

    it('filters on a single tag', async () => {
      expect(await listedIds('?tags=back')).toEqual(['card-1']);
    });

    it('keeps the cards having at least one of several tags', async () => {
      expect(await listedIds('?tags=back&tags=front')).toEqual([
        'card-1',
        'card-2',
      ]);
    });
  });
});
