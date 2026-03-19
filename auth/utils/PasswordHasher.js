/**
 * PasswordHasher - Handles secure password hashing using Web Crypto API (SHA-256)
 * 
 * This class provides methods to hash passwords and verify them against stored hashes.
 * Uses SHA-256 hashing algorithm via the Web Crypto API for security.
 */
class PasswordHasher {
  /**
   * Hash a password using SHA-256
   * @param {string} password - Plain text password
   * @returns {Promise<string>} - Hex-encoded hash
   */
  async hash(password) {
    // Convert password string to Uint8Array
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    
    // Hash using SHA-256
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    
    // Convert buffer to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  }

  /**
   * Verify a password against a hash
   * @param {string} password - Plain text password
   * @param {string} hash - Stored hash
   * @returns {Promise<boolean>}
   */
  async verify(password, hash) {
    const passwordHash = await this.hash(password);
    return passwordHash === hash;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PasswordHasher;
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined' && !window.PasswordHasher) {
  window.PasswordHasher = PasswordHasher;
}
