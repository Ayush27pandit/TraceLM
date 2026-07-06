import { startWorker } from './worker.js';

startWorker().catch((err) => {
  console.error('worker failed to start', err);
  process.exit(1);
});
