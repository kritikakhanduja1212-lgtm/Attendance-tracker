/**
 * Auth Loader - Loads all authentication modules once
 * Prevents duplicate declarations and ensures proper initialization
 */

(function() {
  // Check if already loaded
  if (window.authLoaded) {
    console.log('Auth modules already loaded');
    return;
  }

  // Mark as loaded
  window.authLoaded = true;

  // Create a namespace for auth modules
  window.Auth = window.Auth || {};

  console.log('Auth modules loaded successfully');
})();
