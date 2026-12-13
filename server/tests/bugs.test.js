import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';

const app = require('../src/app');
const bugService = require('../src/services/bug.service');
const AppError = require('../src/utils/AppError');

const SAMPLE_BUG_ID = '65f1a2b3c4d5e6f7a8b9c0d1';

const SAMPLE_BUG = {
  _id: SAMPLE_BUG_ID,
  title: 'Login button stays disabled',
  description: 'After entering invalid credentials, the submit button never re-enables.',
  status: 'open',
  severity: 'high',
  priority: 'high',
  projectKey: 'AUTH',
  assigneeName: 'Alex',
  reporterName: 'Suja',
  tags: ['ui', 'auth'],
  createdAt: '2026-12-13T10:00:00.000Z',
  updatedAt: '2026-12-13T10:00:00.000Z',
};

describe('Bug Reports API (/api/v1/bugs)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/v1/bugs returns list, summary, and pagination', async () => {
    vi.spyOn(bugService, 'listBugs').mockResolvedValue({
      bugs: [SAMPLE_BUG],
      summary: {
        total: 1,
        open: 1,
        in_progress: 0,
        resolved: 0,
        closed: 0,
        critical: 0,
      },
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    const res = await request(app).get('/api/v1/bugs?status=open&search=login');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.summary.open).toBe(1);
    expect(bugService.listBugs).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'open', search: 'login', page: 1, limit: 20 })
    );
  });

  it('POST /api/v1/bugs validates input and returns 400 on invalid payload', async () => {
    const res = await request(app).post('/api/v1/bugs').send({
      title: 'ab',
      description: 'no',
      severity: 'extreme',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(2);
  });

  it('POST /api/v1/bugs creates a bug report and returns 201', async () => {
    vi.spyOn(bugService, 'createBug').mockResolvedValue(SAMPLE_BUG);

    const res = await request(app).post('/api/v1/bugs').send({
      title: '  Login button stays disabled  ',
      description: 'After entering invalid credentials, the submit button never re-enables.',
      severity: 'high',
      priority: 'high',
      projectKey: 'auth',
      assigneeName: 'Alex',
      reporterName: 'Suja',
      tags: ['ui', 'auth'],
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(SAMPLE_BUG_ID);
    expect(bugService.createBug).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Login button stays disabled',
        projectKey: 'AUTH',
      })
    );
  });

  it('GET /api/v1/bugs/:id returns 400 for invalid ObjectId', async () => {
    const res = await request(app).get('/api/v1/bugs/not-an-object-id');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/bugs/:id returns 404 when bug is not found', async () => {
    vi.spyOn(bugService, 'getBugById').mockRejectedValue(
      new AppError('Bug report not found.', 404, 'BUG_NOT_FOUND')
    );

    const res = await request(app).get(`/api/v1/bugs/${SAMPLE_BUG_ID}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('BUG_NOT_FOUND');
  });

  it('PATCH /api/v1/bugs/:id rejects empty update body with 400', async () => {
    const res = await request(app).patch(`/api/v1/bugs/${SAMPLE_BUG_ID}`).send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('PATCH /api/v1/bugs/:id updates status and returns 200', async () => {
    vi.spyOn(bugService, 'updateBug').mockResolvedValue({
      ...SAMPLE_BUG,
      status: 'resolved',
    });

    const res = await request(app)
      .patch(`/api/v1/bugs/${SAMPLE_BUG_ID}`)
      .send({ status: 'resolved' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('resolved');
  });

  it('DELETE /api/v1/bugs/:id deletes bug and returns 200', async () => {
    vi.spyOn(bugService, 'deleteBug').mockResolvedValue(SAMPLE_BUG);

    const res = await request(app).delete(`/api/v1/bugs/${SAMPLE_BUG_ID}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('buildBugFilter escapes regex special characters in search queries', () => {
    const filter = bugService.buildBugFilter({ search: '500 (critical) [api]' });
    expect(filter.$or[0].title).toBeInstanceOf(RegExp);
    expect(filter.$or[0].title.source).toContain('\\(critical\\)');
    expect(filter.$or[0].title.source).toContain('\\[api\\]');
  });
});
