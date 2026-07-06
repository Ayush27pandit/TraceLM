import { describe, it, expect } from 'vitest';
import { observedLLMCall } from '../src/index';

describe('observedLLMCall', () => {
  it('returns the original call result on success', async () => {
    const result = await observedLLMCall({
      provider: 'anthropic',
      tag: 'test-feature',
      call: async () => ({ content: 'hello', model: 'claude-sonnet-4-20250514', usage: { input_tokens: 10, output_tokens: 5 } }),
      enqueue: async () => {},
    });
    expect(result).toEqual({ content: 'hello', model: 'claude-sonnet-4-20250514', usage: { input_tokens: 10, output_tokens: 5 } });
  });

  it('re-throws the original error on failure', async () => {
    await expect(observedLLMCall({
      provider: 'openai',
      tag: 'test-feature',
      call: async () => { throw new Error('API error'); },
      enqueue: async () => {},
    })).rejects.toThrow('API error');
  });

  it('does not fail when enqueue throws (fire-and-forget)', async () => {
    const result = await observedLLMCall({
      provider: 'anthropic',
      tag: 'test-feature',
      call: async () => ({ content: 'hello', model: 'claude-sonnet-4-20250514', usage: { input_tokens: 10, output_tokens: 5 } }),
      enqueue: async () => { throw new Error('queue down'); },
    });
    expect(result).toEqual({ content: 'hello', model: 'claude-sonnet-4-20250514', usage: { input_tokens: 10, output_tokens: 5 } });
  });

  it('throws synchronously for streaming calls', () => {
    const streamCall = async function*() { yield 'chunk'; };
    expect(() => observedLLMCall({
      provider: 'anthropic',
      tag: 'test',
      call: streamCall as any,
      enqueue: async () => {},
    })).toThrow('streaming');
  });

  it('passes through a provided requestId', async () => {
    const events: any[] = [];
    await observedLLMCall({
      provider: 'openai',
      tag: 'test',
      call: async () => ({ model: 'gpt-4o-2024-08-06', usage: { prompt_tokens: 5, completion_tokens: 3 } }),
      requestId: 'req_custom',
      enqueue: async (e: any) => { events.push(e); },
    });
    expect(events[0].requestId).toBe('req_custom');
  });
});
