/**
 * Access Control - Role-based access control validation
 * Validates user permissions and enforces authorization rules
 */
class AccessControl {
  constructor(tokenManager) {
    this.tokenManager = tokenManager;
    this.permissions = this.initializePermissions();
  }

  /**
   * Initialize role-based permissions
   */
  initializePermissions() {
    return {
      STUDENT: [
        'view_own_profile',
        'view_own_attendance',
        'view_own_schedule',
        'view_own_notifications',
        'download_certificate',
        'mark_notification_read',
      ],
      TEACHER: [
        'view_assigned_students',
        'mark_attendance',
        'mark_bulk_attendance',
        'generate_qrcode',
        'view_attendance_records',
        'export_attendance_report',
        'view_class_information',
        'update_class_information',
        'view_student_performance',
      ],
      ADMIN: [
        'view_pending_approvals',
        'approve_user',
        'reject_user',
        'view_all_users',
        'deactivate_user',
        'manage_subjects',
        'manage_classes',
        'view_statistics',
        'generate_reports',
        'manage_attendance_policies',
      ],
      PARENT: [
        'view_children',
        'view_child_attendance',
        'view_child_notifications',
        'view_child_performance',
      ],
    };
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(permission) {
    const user = this.tokenManager.getUser();
    if (!user) {
      return false;
    }

    const rolePermissions = this.permissions[user.role] || [];
    return rolePermissions.includes(permission);
  }

  /**
   * Check if user has any of the specified permissions
   */
  hasAnyPermission(permissions) {
    return permissions.some(permission => this.hasPermission(permission));
  }

  /**
   * Check if user has all specified permissions
   */
  hasAllPermissions(permissions) {
    return permissions.every(permission => this.hasPermission(permission));
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    return this.tokenManager.hasRole(role);
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles) {
    return this.tokenManager.hasAnyRole(roles);
  }

  /**
   * Enforce permission - throw error if not authorized
   */
  enforcePermission(permission) {
    if (!this.hasPermission(permission)) {
      const error = new Error(`Permission denied: ${permission}`);
      error.type = 'PERMISSION_DENIED';
      throw error;
    }
  }

  /**
   * Enforce role - throw error if not authorized
   */
  enforceRole(role) {
    if (!this.hasRole(role)) {
      const error = new Error(`Access denied: requires ${role} role`);
      error.type = 'ROLE_DENIED';
      throw error;
    }
  }

  /**
   * Get all permissions for current user
   */
  getPermissions() {
    const user = this.tokenManager.getUser();
    if (!user) {
      return [];
    }

    return this.permissions[user.role] || [];
  }

  /**
   * Get user role
   */
  getRole() {
    return this.tokenManager.getRole();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return this.tokenManager.isAuthenticated();
  }

  /**
   * Check if user can access resource
   */
  canAccessResource(resourceType, userId = null) {
    const user = this.tokenManager.getUser();
    if (!user) {
      return false;
    }

    // Admin can access everything
    if (user.role === 'ADMIN') {
      return true;
    }

    // Users can access their own resources
    if (userId && user.id === userId) {
      return true;
    }

    // Role-based resource access
    const resourceAccess = {
      STUDENT: ['student_dashboard', 'own_profile', 'own_attendance'],
      TEACHER: ['teacher_dashboard', 'assigned_students', 'attendance_records'],
      PARENT: ['parent_dashboard', 'children_data'],
    };

    const allowedResources = resourceAccess[user.role] || [];
    return allowedResources.includes(resourceType);
  }

  /**
   * Get access control info for debugging
   */
  getAccessInfo() {
    return {
      isAuthenticated: this.isAuthenticated(),
      role: this.getRole(),
      permissions: this.getPermissions(),
      user: this.tokenManager.getUser(),
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AccessControl;
}
