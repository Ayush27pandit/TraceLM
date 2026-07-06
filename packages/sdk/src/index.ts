import type { Provider, LogEvent, ExtractorResult } from '@tracelm/shared';
import { extractAnthropic } from './extractors/anthropic.js';
import { extractOpenAI } from './extractors/openai.js';
import { computeCostUsd, PRICING_VERSION } from './pricing.js';
import { checkTagHygiene } from './tag-hygiene.js';

export type ObservedLLMCallParams<T> = {
  provider: Provider;
  tag: string;
  call: () => Promise<T>;
  requestId?: string;
  enqueue: (event: LogEvent) => Promise<void>;
};

export type ObservedLLMCallResult<T> = T;

let eventCounter = 0;

function generateId(): string {
  eventCounter++;
  return `evt_${Date.now()}_${eventCounter}`;
}

export function observedLLMCall<T>(params: ObservedLLMCallParams<T>): Promise<ObservedLLMCallResult<T>> {
  const { provider, tag, call, requestId, enqueue } = params;

  checkTagHygiene(tag);

  if (call.constructor.name === 'AsyncGeneratorFunction') {
    throw new Error('streaming responses are not supported in v1 — see docs');
  }

  return _observedLLMCall(provider, tag, call, requestId, enqueue);
}

async function _observedLLMCall<T>(
  provider: Provider, tag: string, call: () => Promise<T>, requestId: string | undefined, enqueue: (event: LogEvent) => Promise<void>,
): Promise<T> {
  const start = Date.now();
  let success = false;
  let errorType: string | null = null;
  let result: T;
  let extractorResult: ExtractorResult = { model: null, inputTokens: null, outputTokens: null, extractionWarning: true };
  let callResponse: unknown = undefined;

  try {
    result = await call();
    callResponse = result as unknown;
    success = true;
  } catch (err) {
    callResponse = undefined;
    success = false;
    errorType = categorizeError(err);
    throw err;
  } finally {
    const latencyMs = Date.now() - start;

    if (success && callResponse !== undefined) {
      const extractors = { anthropic: extractAnthropic, openai: extractOpenAI };
      const extract = extractors[provider];
      extractorResult = extract(callResponse);
    }

    const costUsd = extractorResult.model && extractorResult.inputTokens !== null && extractorResult.outputTokens !== null
      ? computeCostUsd(extractorResult.model, extractorResult.inputTokens, extractorResult.outputTokens)
      : null;

    const event: LogEvent = {
      id: generateId(),
      tag,
      provider,
      model: extractorResult.model ?? 'unknown',
      inputTokens: extractorResult.inputTokens ?? 0,
      outputTokens: extractorResult.outputTokens ?? 0,
      costUsd,
      pricingVersion: PRICING_VERSION,
      requestId: requestId ?? null,
      latencyMs,
      success,
      errorType,
      extractionWarning: extractorResult.extractionWarning,
      createdAt: new Date(),
    };

    enqueue(event).catch(() => {});
  }

  return result!;
}

function categorizeError(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    if (msg.includes('rate') || msg.includes('429')) return 'rate_limit';
    if (msg.includes('timeout') || msg.includes('timed out')) return 'timeout';
    if (msg.includes('auth') || msg.includes('401') || msg.includes('403') || msg.includes('api key')) return 'auth';
    if (msg.includes('bad request') || msg.includes('400')) return 'bad_request';
    return 'unknown';
  }
  return 'unknown';
}
