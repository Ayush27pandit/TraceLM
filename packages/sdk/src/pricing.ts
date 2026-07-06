export const PRICING_VERSION = '2026-07-06';

type ModelPricing = {
  inputPer1kUsd: number;
  outputPer1kUsd: number;
};

const pricingTable: Record<string, ModelPricing> = {
  'claude-sonnet-4-20250514': { inputPer1kUsd: 0.003, outputPer1kUsd: 0.015 },
  'claude-sonnet-4-20241022': { inputPer1kUsd: 0.003, outputPer1kUsd: 0.015 },
  'claude-3-5-sonnet-20241022': { inputPer1kUsd: 0.003, outputPer1kUsd: 0.015 },
  'claude-opus-4-20250514': { inputPer1kUsd: 0.015, outputPer1kUsd: 0.075 },
  'claude-3-5-haiku-20241022': { inputPer1kUsd: 0.0008, outputPer1kUsd: 0.004 },
  'claude-3-haiku-20240307': { inputPer1kUsd: 0.00025, outputPer1kUsd: 0.00125 },
  'gpt-4o-2024-08-06': { inputPer1kUsd: 0.0025, outputPer1kUsd: 0.01 },
  'gpt-4o-2024-05-13': { inputPer1kUsd: 0.005, outputPer1kUsd: 0.015 },
  'gpt-4o-mini-2024-07-18': { inputPer1kUsd: 0.00015, outputPer1kUsd: 0.0006 },
  'gpt-4-turbo-2024-04-09': { inputPer1kUsd: 0.01, outputPer1kUsd: 0.03 },
  // TODO_PRICING: add gpt-4.1 family when pricing is confirmed
};

export function getPricing(model: string): ModelPricing | null {
  return pricingTable[model] ?? null;
}

export function computeCostUsd(model: string, inputTokens: number, outputTokens: number): number | null {
  const pricing = getPricing(model);
  if (!pricing) return null;
  return (inputTokens / 1000) * pricing.inputPer1kUsd + (outputTokens / 1000) * pricing.outputPer1kUsd;
}
