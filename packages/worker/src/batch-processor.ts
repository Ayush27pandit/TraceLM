import type { LogEvent } from '@tracelm/shared';
import type { Pool } from 'pg';

type BatchProcessorOptions = {
  maxSize?: number;
  flushIntervalMs?: number;
};

const DEFAULTS = {
  maxSize: 50,
  flushIntervalMs: 500,
};

export function createBatchProcessor(pool: Pool, options?: BatchProcessorOptions) {
  const { maxSize, flushIntervalMs } = { ...DEFAULTS, ...options };
  let buffer: LogEvent[] = [];
  let intervalHandle: ReturnType<typeof setInterval> | null = null;
  let flushing = false;
  let pendingFlush: Promise<void> | null = null;

  intervalHandle = setInterval(() => {
    if (buffer.length > 0 && !flushing) {
      flush();
    }
  }, flushIntervalMs);

  function buildInsert(events: LogEvent[]): { text: string; values: any[] } {
    const placeholders: string[] = [];
    const values: any[] = [];
    let idx = 1;

    for (const e of events) {
      placeholders.push(
        `($${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++})`
      );
      values.push(
        e.tag, e.provider, e.model, e.inputTokens, e.outputTokens,
        e.costUsd, e.pricingVersion, e.requestId, e.latencyMs,
        e.success, e.errorType, e.extractionWarning, e.createdAt
      );
    }

    const text = `
      INSERT INTO llm_calls (tag, provider, model, input_tokens, output_tokens, cost_usd, pricing_version, request_id, latency_ms, success, error_type, extraction_warning, created_at)
      VALUES ${placeholders.join(', ')}
    `;

    return { text, values };
  }

  async function flush(): Promise<void> {
    if (flushing && pendingFlush) return pendingFlush;
    if (buffer.length === 0) return;

    flushing = true;
    const batch = buffer.splice(0, maxSize);

    pendingFlush = (async () => {
      try {
        const { text, values } = buildInsert(batch);
        await pool.query(text, values);
      } catch (err) {
        console.error('batch insert failed', err);
        throw err;
      } finally {
        flushing = false;
        pendingFlush = null;
      }
    })();

    return pendingFlush;
  }

  function add(event: LogEvent): void {
    buffer.push(event);
    if (buffer.length >= maxSize) {
      flush().catch(() => {});
    }
  }

  async function destroy(): Promise<void> {
    if (intervalHandle) {
      clearInterval(intervalHandle);
      intervalHandle = null;
    }
    await flush();
  }

  return { add, flush, destroy };
}
