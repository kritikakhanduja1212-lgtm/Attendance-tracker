/**
 * Unit Tests for PasswordHasher
 */

const PasswordHasher = require('./PasswordHasher');

describe('PasswordHasher', () => {
  let hasher;

  beforeEach(() => {
    hasher = new PasswordHasher();
  });

  describe('hash', () => {
    it('should hash a password and return a hex string', async () => {
      const password = 'mySecretPassword';
      const hash = await hasher.hash(password);
      
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash).toHaveLength(64); // SHA-256 produces 64 hex characters
      expect(hash).toMatch(/^[a-f0-9]{64}$/); // Only hex characters
    });

    it('should produce different hashes for different passwords', async () => {
      const hash1 = await hasher.hash('password1');
      const hash2 = await hasher.hash('password2');
      
      expect(hash1).not.toBe(hash2);
    });

    it('should produce the same hash for the same password', async () => {
      const password = 'consistentPassword';
      const hash1 = await hasher.hash(password);
      const hash2 = await hasher.hash(password);
      
      expect(hash1).toBe(hash2);
    });

    it('should handle empty string', async () => {
      const hash = await hasher.hash('');
      
      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64);
    });

    it('should handle special characters', async () => {
      const password = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      const hash = await hasher.hash(password);
      
      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64);
    });

    it('should handle unicode characters', async () => {
      const password = '密码🔒';
      const hash = await hasher.hash(password);
      
      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64);
    });

    it('should handle very long passwords', async () => {
      const password = 'a'.repeat(1000);
      const hash = await hasher.hash(password);
      
      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64);
    });
  });

  describe('verify', () => {
    it('should verify correct password against hash', async () => {
      const password = 'correctPassword';
      const hash = await hasher.hash(password);
      const isValid = await hasher.verify(password, hash);
      
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password against hash', async () => {
      const password = 'correctPassword';
      const wrongPassword = 'wrongPassword';
      const hash = await hasher.hash(password);
      const isValid = await hasher.verify(wrongPassword, hash);
      
      expect(isValid).toBe(false);
    });

    it('should be case sensitive', async () => {
      const password = 'Password';
      const hash = await hasher.hash(password);
      const isValid = await hasher.verify('password', hash);
      
      expect(isValid).toBe(false);
    });

    it('should handle empty password verification', async () => {
      const hash = await hasher.hash('');
      const isValid = await hasher.verify('', hash);
      
      expect(isValid).toBe(true);
    });

    it('should reject empty password against non-empty hash', async () => {
      const hash = await hasher.hash('password');
      const isValid = await hasher.verify('', hash);
      
      expect(isValid).toBe(false);
    });
  });
});
