import { describe, it, expect, vi, beforeEach } from 'vitest';
import { startWorker } from '../src/worker';

describe('worker', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('throws if REDIS_URL is not set', async () => {
    const original = process.env.REDIS_URL;
    delete process.env.REDIS_URL;
    await expect(startWorker()).rejects.toThrow('REDIS_URL');
    process.env.REDIS_URL = original;
  });

  it('throws if DATABASE_URL is not set', async () => {
    process.env.REDIS_URL = 'redis://localhost:6379';
    const original = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    await expect(startWorker()).rejects.toThrow('DATABASE_URL');
    process.env.DATABASE_URL = original;
  });
});
