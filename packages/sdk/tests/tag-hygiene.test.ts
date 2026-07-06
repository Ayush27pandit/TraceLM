import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkTagHygiene } from '../src/tag-hygiene';

describe('checkTagHygiene', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('does not warn for normal short tags', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    checkTagHygiene('draft-reply');
    checkTagHygiene('chat-completion');
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns for tags longer than 64 characters', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const longTag = 'a'.repeat(65);
    checkTagHygiene(longTag);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('tag');
  });

  it('warns for UUID-shaped tags', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    checkTagHygiene('550e8400-e29b-41d4-a716-446655440000');
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('only warns once per unique tag value per process lifetime', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    checkTagHygiene('bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
    checkTagHygiene('bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
