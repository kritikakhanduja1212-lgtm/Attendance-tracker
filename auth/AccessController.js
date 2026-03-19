/**
 * AccessController - Role-Based Access Control
 * 
 * Defines and enforces role-based permissions for the authentication system.
 * Implements the permission matrix for student and teacher roles.
 */

class AccessController {
  /**
   * Permission matrix defining what actions each role can perform
   * @private
   */
  static PERMISSIONS = {
    admin: [
      'manage_teachers',
      'manage_students',
      'manage_classes',
      'manage_leaves',
      'view_all_reports',
      'view_all_statistics',
      'send_alerts',
      'manage_system',
      'view_own_attendance',
      'view_own_statistics',
      'update_profile'
    ],
    teacher: [
      'mark_attendance',
      'manage_students',
      'view_all_reports',
      'view_all_statistics',
      'manage_schedule',
      'view_own_attendance',
      'view_own_statistics',
      'view_own_schedule',
      'update_profile'
    ],
    student: [
      'view_own_attendance',
      'view_own_statistics',
      'view_own_schedule',
      'update_profile'
    ]
  };

  /**
   * Check if a role has permission for a specific action
   * @param {string} role - User role ('student' or 'teacher')
   * @param {string} action - Action identifier (e.g., 'mark_attendance')
   * @returns {boolean} - True if role has permission, false otherwise
   */
  static hasPermission(role, action) {
    if (!role || !action) {
      return false;
    }

    const permissions = this.PERMISSIONS[role];
    if (!permissions) {
      return false;
    }

    return permissions.includes(action);
  }

  /**
   * Get all permissions for a specific role
   * @param {string} role - User role ('student' or 'teacher')
   * @returns {string[]} - Array of action identifiers the role can perform
   */
  static getPermissions(role) {
    if (!role) {
      return [];
    }

    return this.PERMISSIONS[role] || [];
  }

  /**
   * Filter data based on role and user ID
   * For students: returns only data belonging to the specific user
   * For teachers: returns all data unfiltered
   * For admin: returns all data unfiltered
   * 
   * @param {string} role - User role ('student', 'teacher', or 'admin')
   * @param {string} userId - User ID for filtering
   * @param {Object[]} data - Array of data objects to filter
   * @returns {Object[]} - Filtered data array
   */
  static filterData(role, userId, data) {
    // Validate inputs
    if (!role || !Array.isArray(data)) {
      return [];
    }

    // Teachers and admins see all data
    if (role === 'teacher' || role === 'admin') {
      return data;
    }

    // Students only see their own data
    if (role === 'student') {
      if (!userId) {
        return [];
      }

      // Filter data to only include items belonging to this user
      // Data items should have either 'userId' or 'studentId' property
      return data.filter(item => {
        return item.userId === userId || item.studentId === userId || item.id === userId;
      });
    }

    // Unknown role - return empty array
    return [];
  }
}

// Export for use in Node.js (tests) and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AccessController;
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined' && !window.AccessController) {
  window.AccessController = AccessController;
}
