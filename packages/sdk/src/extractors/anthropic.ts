import type { ExtractorResult } from '../extractors/types';

interface AnthropicUsage {
  input_tokens?: number;
  output_tokens?: number;
}

interface AnthropicResponse {
  model?: string;
  usage?: AnthropicUsage;
}

export function extractAnthropic(response: unknown): ExtractorResult {
  try {
    const resp = response as AnthropicResponse;
    if (!resp || typeof resp !== 'object') {
      return { model: null, inputTokens: null, outputTokens: null, extractionWarning: true };
    }
    return {
      model: resp.model ?? null,
      inputTokens: resp.usage?.input_tokens ?? null,
      outputTokens: resp.usage?.output_tokens ?? null,
      extractionWarning: resp.model === undefined || resp.usage === undefined,
    };
  } catch {
    return { model: null, inputTokens: null, outputTokens: null, extractionWarning: true };
  }
}
