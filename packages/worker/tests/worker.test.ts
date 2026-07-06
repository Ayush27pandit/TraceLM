import { describe, it, expect, vi, beforeEach } from 'vitest';
import { startWorker } from '../src/worker';

describe('worker', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('throws if REDIS_URL is not set', async () => {
    const originalRedis = process.env.REDIS_URL;
    const originalDb = process.env.DATABASE_URL;
    delete process.env.REDIS_URL;
    process.env.DATABASE_URL = 'postgres://localhost:5432/test';
    try {
      await expect(startWorker()).rejects.toThrow('REDIS_URL');
    } finally {
      if (originalRedis) process.env.REDIS_URL = originalRedis;
      else delete process.env.REDIS_URL;
      if (originalDb) process.env.DATABASE_URL = originalDb;
      else delete process.env.DATABASE_URL;
    }
  });

  it('throws if DATABASE_URL is not set', async () => {
    process.env.REDIS_URL = 'redis://localhost:6379';
    const original = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      await expect(startWorker()).rejects.toThrow('DATABASE_URL');
    } finally {
      if (original) process.env.DATABASE_URL = original;
      else delete process.env.DATABASE_URL;
    }
  });
});
