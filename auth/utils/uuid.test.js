/**
 * Unit Tests for UUID Generation
 */

const { generateUUID } = require('./uuid');

describe('generateUUID', () => {
  it('should generate a valid UUID v4 format', () => {
    const uuid = generateUUID();
    
    expect(uuid).toBeDefined();
    expect(typeof uuid).toBe('string');
    
    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(uuid).toMatch(uuidRegex);
  });

  it('should generate unique UUIDs', () => {
    const uuid1 = generateUUID();
    const uuid2 = generateUUID();
    const uuid3 = generateUUID();
    
    expect(uuid1).not.toBe(uuid2);
    expect(uuid2).not.toBe(uuid3);
    expect(uuid1).not.toBe(uuid3);
  });

  it('should generate UUIDs with correct version (4)', () => {
    const uuid = generateUUID();
    const versionChar = uuid.charAt(14); // 15th character (0-indexed)
    
    expect(versionChar).toBe('4');
  });

  it('should generate UUIDs with correct variant', () => {
    const uuid = generateUUID();
    const variantChar = uuid.charAt(19); // 20th character (0-indexed)
    
    // Variant should be 8, 9, a, or b
    expect(['8', '9', 'a', 'b', 'A', 'B']).toContain(variantChar);
  });

  it('should generate many unique UUIDs', () => {
    const uuids = new Set();
    const count = 1000;
    
    for (let i = 0; i < count; i++) {
      uuids.add(generateUUID());
    }
    
    // All UUIDs should be unique
    expect(uuids.size).toBe(count);
  });

  it('should have correct length', () => {
    const uuid = generateUUID();
    
    // UUID format is 36 characters (32 hex + 4 hyphens)
    expect(uuid).toHaveLength(36);
  });

  it('should have hyphens in correct positions', () => {
    const uuid = generateUUID();
    
    expect(uuid.charAt(8)).toBe('-');
    expect(uuid.charAt(13)).toBe('-');
    expect(uuid.charAt(18)).toBe('-');
    expect(uuid.charAt(23)).toBe('-');
  });
});
