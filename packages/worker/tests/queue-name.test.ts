import { describe, it, expect } from 'vitest';
import { QUEUE_NAME, DLQ_NAME } from '../src/queue-name';

describe('queue-name', () => {
  it('defines a queue name', () => {
    expect(QUEUE_NAME).toBe('llm-log-events');
  });

  it('defines a dlq name', () => {
    expect(DLQ_NAME).toBe('llm-log-events-failed');
  });
});
