import { describe, it, expect } from 'vitest';
import { extractOpenAI } from '../../src/extractors/openai';

describe('extractOpenAI', () => {
  it('extracts fields from a valid OpenAI chat completion response', () => {
    const response = {
      model: 'gpt-4o-2024-08-06',
      usage: { prompt_tokens: 150, completion_tokens: 42 },
    };
    const result = extractOpenAI(response);
    expect(result.model).toBe('gpt-4o-2024-08-06');
    expect(result.inputTokens).toBe(150);
    expect(result.outputTokens).toBe(42);
    expect(result.extractionWarning).toBe(false);
  });

  it('returns null fields and warning on unrecognized shape', () => {
    const result = extractOpenAI({});
    expect(result.model).toBeNull();
    expect(result.inputTokens).toBeNull();
    expect(result.outputTokens).toBeNull();
    expect(result.extractionWarning).toBe(true);
  });

  it('does not throw on null input', () => {
    expect(() => extractOpenAI(null)).not.toThrow();
  });
});
