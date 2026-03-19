/**
 * UUID Generation Utility
 * 
 * Generates UUID v4 identifiers for user IDs
 */

/**
 * Generate a UUID v4
 * @returns {string} - UUID v4 string
 */
function generateUUID() {
  // Use crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback implementation for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { generateUUID };
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined') {
  window.generateUUID = generateUUID;
}
