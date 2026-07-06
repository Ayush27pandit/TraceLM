import { describe, it, expect } from 'vitest';
import { getPricing, PRICING_VERSION, computeCostUsd } from '../src/pricing';

describe('pricing table', () => {
  it('has a non-empty PRICING_VERSION', () => {
    expect(PRICING_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('returns pricing for claude-sonnet-4-20250514', () => {
    const price = getPricing('claude-sonnet-4-20250514');
    expect(price).not.toBeNull();
    expect(price!.inputPer1kUsd).toBeGreaterThan(0);
    expect(price!.outputPer1kUsd).toBeGreaterThan(0);
  });

  it('returns pricing for gpt-4o-2024-08-06', () => {
    const price = getPricing('gpt-4o-2024-08-06');
    expect(price).not.toBeNull();
    expect(price!.inputPer1kUsd).toBeGreaterThan(0);
    expect(price!.outputPer1kUsd).toBeGreaterThan(0);
  });

  it('returns null for unknown model', () => {
    expect(getPricing('unknown-model-v1')).toBeNull();
  });

  describe('computeCostUsd', () => {
    it('calculates cost for claude-sonnet-4-20250514', () => {
      const cost = computeCostUsd('claude-sonnet-4-20250514', 1000, 500);
      expect(cost).toBeCloseTo(0.0105);
    });

    it('returns null for unknown model', () => {
      expect(computeCostUsd('unknown-model', 1000, 500)).toBeNull();
    });
  });
});
