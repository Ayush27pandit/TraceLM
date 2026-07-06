import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createBatchProcessor } from '../src/batch-processor';

describe('batch-processor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('flushes when buffer reaches maxSize', () => {
    const mockQuery = vi.fn().mockResolvedValue({ rowCount: 2 });
    const pool = { query: mockQuery } as any;
    const processor = createBatchProcessor(pool, { maxSize: 2, flushIntervalMs: 5000 });

    processor.add({ id: 'evt_1', tag: 'a' } as any);
    processor.add({ id: 'evt_2', tag: 'b' } as any);

    expect(mockQuery).toHaveBeenCalledTimes(1);
    processor.destroy();
  });

  it('flushes on interval when buffer has events', () => {
    const mockQuery = vi.fn().mockResolvedValue({ rowCount: 1 });
    const pool = { query: mockQuery } as any;
    const processor = createBatchProcessor(pool, { maxSize: 50, flushIntervalMs: 500 });

    processor.add({ id: 'evt_1', tag: 'a' } as any);
    expect(mockQuery).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);
    expect(mockQuery).toHaveBeenCalledTimes(1);
    processor.destroy();
  });

  it('does not flush when buffer is empty', () => {
    const mockQuery = vi.fn();
    const pool = { query: mockQuery } as any;
    const processor = createBatchProcessor(pool, { maxSize: 50, flushIntervalMs: 500 });

    vi.advanceTimersByTime(500);
    expect(mockQuery).not.toHaveBeenCalled();
    processor.destroy();
  });

  it('flush() resolves after writing all buffered events', async () => {
    const mockQuery = vi.fn().mockResolvedValue({ rowCount: 3 });
    const pool = { query: mockQuery } as any;
    const processor = createBatchProcessor(pool, { maxSize: 50, flushIntervalMs: 5000 });

    processor.add({ id: 'evt_1' } as any);
    processor.add({ id: 'evt_2' } as any);
    processor.add({ id: 'evt_3' } as any);

    await processor.flush();

    expect(mockQuery).toHaveBeenCalledTimes(1);
    const callArg = mockQuery.mock.calls[0][0];
    expect(callArg).toContain('INSERT');
    processor.destroy();
  });
});
