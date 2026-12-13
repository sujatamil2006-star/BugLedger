import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
const validate = require('../src/middleware/validate');
const { stripDangerousKeys } = require('../src/middleware/sanitize');
const AppError = require('../src/utils/AppError');

describe('Validation & Security Middleware', () => {
  it('validate passes parsed data and calls next() without error for valid input', () => {
    const schema = {
      body: z.object({
        title: z.string().trim().min(3),
      }),
    };

    const req = { body: { title: '  Login button unresponsive  ' }, params: {}, query: {} };
    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(req.body.title).toBe('Login button unresponsive');
    expect(next).toHaveBeenCalledWith();
  });

  it('validate forwards AppError(400) with details when input is invalid', () => {
    const schema = {
      body: z.object({
        title: z.string().min(3),
      }),
    };

    const req = { body: { title: 'ab' }, params: {}, query: {} };
    const next = vi.fn();

    validate(schema)(req, {}, next);

    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.details).toHaveLength(1);
    expect(err.details[0].field).toBe('title');
  });

  it('stripDangerousKeys removes MongoDB operator keys recursively', () => {
    const payload = {
      email: 'dev@bugledger.local',
      $gt: '',
      nested: {
        $ne: null,
        'profile.role': 'admin',
        safe: 'ok',
      },
    };

    stripDangerousKeys(payload);

    expect(payload).toEqual({
      email: 'dev@bugledger.local',
      nested: {
        safe: 'ok',
      },
    });
  });
});
