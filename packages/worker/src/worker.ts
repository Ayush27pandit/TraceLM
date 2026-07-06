import { Worker as BullWorker } from 'bullmq';
import { Pool } from 'pg';
import { QUEUE_NAME } from './queue-name.js';
import { createBatchProcessor } from './batch-processor.js';

export async function startWorker(): Promise<{ stop: () => Promise<void> }> {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) throw new Error('REDIS_URL environment variable is required');

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL environment variable is required');

  const pool = new Pool({ connectionString: databaseUrl });
  const batchProcessor = createBatchProcessor(pool);
  let isShuttingDown = false;

  const bullWorker = new BullWorker(
    QUEUE_NAME,
    async (job) => {
      if (isShuttingDown) {
        throw new Error('worker shutting down');
      }
      batchProcessor.add(job.data);
    },
    {
      connection: { url: redisUrl },
      concurrency: 1,
    }
  );

  bullWorker.on('failed', (job, err) => {
    if (job && job.attemptsMade >= (job.opts?.attempts ?? 3)) {
      console.error(`job ${job.id} failed after max attempts`, err);
    }
  });

  const shutdown = async () => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log('shutting down worker...');
    try { await bullWorker.close(); } catch (e) { console.error('error closing worker', e); }
    try { await batchProcessor.flush(); } catch (e) { console.error('error flushing buffer', e); }
    try { await pool.end(); } catch (e) { console.error('error closing pool', e); }
    console.log('worker stopped');
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return { stop: shutdown };
}
