import type { ExtractorResult } from '../extractors/types';

interface OpenAIUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
}

interface OpenAIResponse {
  model?: string;
  usage?: OpenAIUsage;
}

export function extractOpenAI(response: unknown): ExtractorResult {
  try {
    const resp = response as OpenAIResponse;
    if (!resp || typeof resp !== 'object') {
      return { model: null, inputTokens: null, outputTokens: null, extractionWarning: true };
    }
    return {
      model: resp.model ?? null,
      inputTokens: resp.usage?.prompt_tokens ?? null,
      outputTokens: resp.usage?.completion_tokens ?? null,
      extractionWarning: resp.model === undefined || resp.usage === undefined,
    };
  } catch {
    return { model: null, inputTokens: null, outputTokens: null, extractionWarning: true };
  }
}
