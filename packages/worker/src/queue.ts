import { Queue } from 'bullmq';
import type { LogEvent } from '@tracelm/shared';
import { QUEUE_NAME } from './queue-name.js';

type RedisConnection = { host: string; port: number; password?: string };

export function createQueue(connection: RedisConnection): Queue {
  return new Queue(QUEUE_NAME, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    },
  });
}

export async function enqueueLogEvent(queue: Queue, event: LogEvent): Promise<void> {
  await queue.add('log-event', event, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
  });
}
