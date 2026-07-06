-- packages/worker/src/migrations/001_init.sql
-- Reference migration. Prisma manages the actual migration tracking.
-- This file documents the exact schema the system expects.

CREATE TABLE IF NOT EXISTS llm_calls (
  id BIGSERIAL PRIMARY KEY,
  tag TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INT NOT NULL,
  output_tokens INT NOT NULL,
  cost_usd NUMERIC(12,6),
  pricing_version TEXT,
  request_id TEXT,
  latency_ms INT NOT NULL,
  success BOOLEAN NOT NULL,
  error_type TEXT,
  extraction_warning BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_error_type_consistency CHECK (
    (success = true  AND error_type IS NULL) OR
    (success = false AND error_type IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_llm_calls_created_at ON llm_calls (created_at);
CREATE INDEX IF NOT EXISTS idx_llm_calls_tag_created_at ON llm_calls (tag, created_at);
CREATE INDEX IF NOT EXISTS idx_llm_calls_model_created_at ON llm_calls (model, created_at);
CREATE INDEX IF NOT EXISTS idx_llm_calls_request_id ON llm_calls (request_id) WHERE request_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS llm_calls_hourly (
  hour_bucket TIMESTAMPTZ NOT NULL,
  tag TEXT NOT NULL,
  model TEXT NOT NULL,
  call_count INT NOT NULL,
  total_cost_usd NUMERIC(12,6),
  total_input_tokens BIGINT NOT NULL,
  total_output_tokens BIGINT NOT NULL,
  error_count INT NOT NULL,
  p50_latency_ms INT,
  p95_latency_ms INT,
  p99_latency_ms INT,
  PRIMARY KEY (hour_bucket, tag, model)
);

CREATE INDEX IF NOT EXISTS idx_llm_calls_hourly_bucket ON llm_calls_hourly (hour_bucket);
