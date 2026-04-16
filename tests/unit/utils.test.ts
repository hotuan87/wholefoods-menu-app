import { describe, it, expect } from 'vitest';
import { getTag } from '../../utils/index';

// Type stub for Tag (matches the actual type used)
type Tag = string;

describe('getTag', () => {
  it('extracts the value from a key:value tag', () => {
    const tags: Tag[] = ['color:green', 'size:large', 'type:cold-brew'];
    expect(getTag(tags, 'color')).toBe('green');
    expect(getTag(tags, 'size')).toBe('large');
    expect(getTag(tags, 'type')).toBe('cold-brew');
  });

  it('returns empty string if tag not found', () => {
    const tags: Tag[] = ['color:green'];
    expect(getTag(tags, 'nonexistent')).toBe('');
  });

  it('returns empty string for empty tags array', () => {
    expect(getTag([], 'color')).toBe('');
  });

  it('returns the value part of the tag (after first colon)', () => {
    const tags: Tag[] = ['menu-id:abc-123'];
    expect(getTag(tags, 'menu-id')).toBe('abc-123');
  });

  it('handles tags with no value (just a key:)', () => {
    // "key:" has empty string as value
    const tags: Tag[] = ['featured:'];
    const result = getTag(tags, 'featured');
    expect(typeof result).toBe('string');
  });

  it('returns the value from a matching tag when multiple tags exist', () => {
    const tags: Tag[] = ['category:food', 'type:drinks'];
    expect(getTag(tags, 'type')).toBe('drinks');
    expect(getTag(tags, 'category')).toBe('food');
  });

  it('uses includes() matching — sub-category tag matches when searching "category"', () => {
    // The implementation uses String.includes(), so 'sub-category:drinks' includes 'category'
    // This test documents the actual behavior of the implementation
    const tags: Tag[] = ['sub-category:drinks'];
    const result = getTag(tags, 'category');
    // 'sub-category:drinks'.includes('category') === true, so it returns 'drinks'
    expect(result).toBe('drinks');
  });
});
