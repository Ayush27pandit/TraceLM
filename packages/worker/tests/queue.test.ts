import { describe, it, expect, vi } from 'vitest';
import { Queue } from 'bullmq';
import { QUEUE_NAME, DLQ_NAME } from '../src/queue-name';
import { createQueue, enqueueLogEvent } from '../src/queue';

vi.mock('bullmq', () => {
  function MockQueue(this: any, name: string) {
    this.name = name;
    this.close = vi.fn();
    this.add = vi.fn();
  }
  return { Queue: MockQueue as any };
});

describe('queue', () => {
  it('creates a Queue with the correct name', () => {
    const connection = { host: 'localhost', port: 6379 };
    const queue = createQueue(connection);
    expect(queue).toBeInstanceOf(Queue);
    expect(queue.name).toBe(QUEUE_NAME);
    queue.close();
  });

  it('enqueueLogEvent adds a job to the queue', async () => {
    const mockAdd = vi.fn().mockResolvedValue({ id: 'job1' });
    const mockQueue = { add: mockAdd } as unknown as Queue;
    const event = { id: 'evt_1', tag: 'test' } as any;

    await enqueueLogEvent(mockQueue, event);

    expect(mockAdd).toHaveBeenCalledWith('log-event', event, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });
  });
});
