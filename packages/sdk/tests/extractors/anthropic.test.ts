import { describe, it, expect } from 'vitest';
import { extractAnthropic } from '../../src/extractors/anthropic';

describe('extractAnthropic', () => {
  it('extracts fields from a valid Anthropic message response', () => {
    const response = {
      content: [{ text: 'Hello' }],
      model: 'claude-sonnet-4-20250514',
      usage: { input_tokens: 150, output_tokens: 42 },
    };
    const result = extractAnthropic(response);
    expect(result.model).toBe('claude-sonnet-4-20250514');
    expect(result.inputTokens).toBe(150);
    expect(result.outputTokens).toBe(42);
    expect(result.extractionWarning).toBe(false);
  });

  it('returns null fields and warning on unrecognized shape', () => {
    const result = extractAnthropic({});
    expect(result.model).toBeNull();
    expect(result.inputTokens).toBeNull();
    expect(result.outputTokens).toBeNull();
    expect(result.extractionWarning).toBe(true);
  });

  it('does not throw on null input', () => {
    expect(() => extractAnthropic(null)).not.toThrow();
  });
});
