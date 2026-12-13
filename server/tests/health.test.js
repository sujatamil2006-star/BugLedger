import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('API Health & Error Foundation', () => {
  it('GET /api/v1/health returns 200 and service status', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      status: 'ok',
      service: 'bugledger-api',
      environment: 'test',
    });
    expect(typeof response.body.data.timestamp).toBe('string');
  });

  it('returns structured 404 JSON for unknown routes', async () => {
    const response = await request(app).get('/api/v1/unknown-endpoint');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('returns 400 INVALID_JSON when request body contains malformed JSON', async () => {
    const response = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });
});
