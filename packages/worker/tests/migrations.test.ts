import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('001_init.sql migration', () => {
  const sql = readFileSync(resolve(__dirname, '../src/migrations/001_init.sql'), 'utf-8');

  it('creates llm_calls table', () => {
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS llm_calls');
  });

  it('creates llm_calls_hourly table', () => {
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS llm_calls_hourly');
  });

  it('has error type consistency CHECK constraint', () => {
    expect(sql).toContain('chk_error_type_consistency');
  });

  it('has indexes for llm_calls', () => {
    expect(sql).toContain('idx_llm_calls_created_at');
    expect(sql).toContain('idx_llm_calls_tag_created_at');
    expect(sql).toContain('idx_llm_calls_model_created_at');
    expect(sql).toContain('idx_llm_calls_request_id');
  });

  it('has primary key on hourly table', () => {
    expect(sql).toContain('PRIMARY KEY (hour_bucket, tag, model)');
  });
});
