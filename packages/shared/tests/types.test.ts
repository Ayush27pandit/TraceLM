import { describe, it, expect } from 'vitest';
import type { LogEvent, Provider } from '../src/types';

describe('LogEvent type', () => {
  it('constructs a valid LogEvent object', () => {
    const event: LogEvent = {
      id: 'evt_001',
      tag: 'draft-reply',
      provider: 'anthropic',
      model: 'claude-sonnet-4-20250514',
      inputTokens: 150,
      outputTokens: 42,
      costUsd: 0.0021,
      pricingVersion: '2026-07-06',
      requestId: 'req_abc123',
      latencyMs: 1200,
      success: true,
      errorType: null,
      extractionWarning: false,
      createdAt: new Date('2026-07-07T12:00:00Z'),
    };
    expect(event).toBeDefined();
    expect(event.provider).toBe('anthropic');
  });
});
