import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createHttpTestApp } from './http-test-app.js';

describe('GET /metrics', () => {
  let app: INestApplication;

  beforeEach(async () => {
    app = await createHttpTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('lists the metrics as in the API contract', async () => {
    const response = await request(app.getHttpServer())
      .get('/metrics')
      .expect(200);

    expect(response.body).toHaveLength(5);
    expect(response.body[0]).toEqual({
      code: 'TEST_COVERAGE',
      label: 'Couverture de test',
      unit: '%',
      comparison: 'AT_LEAST',
    });
    expect(response.body[1]).toMatchObject({
      code: 'CYCLOMATIC_COMPLEXITY',
      comparison: 'AT_MOST',
    });
  });
});
