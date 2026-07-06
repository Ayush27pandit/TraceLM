export type Provider = 'anthropic' | 'openai';

export interface LogEvent {
  id: string;
  tag: string;
  provider: Provider;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number | null;
  pricingVersion: string | null;
  requestId: string | null;
  latencyMs: number;
  success: boolean;
  errorType: string | null;
  extractionWarning: boolean;
  createdAt: Date;
}

export type ExtractorResult = {
  model: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  extractionWarning: boolean;
};

export type ErrorType = 'rate_limit' | 'timeout' | 'auth' | 'bad_request' | 'unknown';
