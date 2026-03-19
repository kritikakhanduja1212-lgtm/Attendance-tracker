/**
 * AdminDashboard Component
 * Manages all admin dashboard functionality including approvals, user management, and reports
 */
class AdminDashboard {
  constructor(httpClient, cacheManager, tokenManager, accessControl, dataIsolation) {
    this.http = httpClient;
    this.cache = cacheManager;
    this.tokenManager = tokenManager;
    this.accessControl = accessControl;
    this.dataIsolation = dataIsolation;
    this.adminService = new AdminApiService(httpClient, cacheManager);
    this.currentUser = tokenManager.getUser();
    this.refreshInterval = null;
  }

  /**
   * Initialize dashboard
   */
  async initialize() {
    try {
      this.accessControl.enforceRole('ADMIN');
      await Promise.all([
        this.loadPendingApprovals(),
        this.loadStatistics(),
      ]);
      this.startAutoRefresh();
      return { success: true };
    } catch (error) {
      console.error('Dashboard initialization error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load pending approvals
   */
  async loadPendingApprovals(page = 1, limit = 10) {
    try {
      const approvals = await this.adminService.getPendingApprovals(page, limit);
      return { success: true, data: approvals };
    } catch (error) {
      console.error('Error loading pending approvals:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Approve user
   */
  async approveUser(userId) {
    try {
      const result = await this.adminService.approveUser(userId);
      this.cache.invalidatePattern('admin:approvals');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error approving user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Reject user
   */
  async rejectUser(userId, reason) {
    try {
      if (!reason || reason.trim().length === 0) {
        throw new Error('Rejection reason is required');
      }
      const result = await this.adminService.rejectUser(userId, reason);
      this.cache.invalidatePattern('admin:approvals');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error rejecting user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load all users
   */
  async loadAllUsers(filters = {}, page = 1, limit = 10) {
    try {
      const users = await this.adminService.getAllUsers(filters, page, limit);
      return { success: true, data: users };
    } catch (error) {
      console.error('Error loading users:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Deactivate user
   */
  async deactivateUser(userId) {
    try {
      const result = await this.adminService.deactivateUser(userId);
      this.cache.invalidatePattern('admin:users');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error deactivating user:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load subjects
   */
  async loadSubjects(filters = {}) {
    try {
      const subjects = await this.adminService.getSubjects(filters);
      return { success: true, data: subjects };
    } catch (error) {
      console.error('Error loading subjects:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Create subject
   */
  async createSubject(data) {
    try {
      this.validateSubjectData(data);
      const result = await this.adminService.createSubject(data);
      this.cache.invalidatePattern('admin:subjects');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error creating subject:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Assign teacher to subject
   */
  async assignTeacherToSubject(subjectId, teacherId) {
    try {
      const result = await this.adminService.assignTeacherToSubject(subjectId, teacherId);
      this.cache.invalidatePattern('admin:subjects');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error assigning teacher:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load classes
   */
  async loadClasses(filters = {}) {
    try {
      const classes = await this.adminService.getClasses(filters);
      return { success: true, data: classes };
    } catch (error) {
      console.error('Error loading classes:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Create class
   */
  async createClass(data) {
    try {
      this.validateClassData(data);
      const result = await this.adminService.createClass(data);
      this.cache.invalidatePattern('admin:classes');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error creating class:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Enroll students in class
   */
  async enrollStudents(classId, studentIds) {
    try {
      if (!Array.isArray(studentIds) || studentIds.length === 0) {
        throw new Error('No students selected');
      }
      const result = await this.adminService.enrollStudents(classId, studentIds);
      this.cache.invalidatePattern('admin:classes');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error enrolling students:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load statistics
   */
  async loadStatistics() {
    try {
      const stats = await this.adminService.getStatistics();
      return { success: true, data: stats };
    } catch (error) {
      console.error('Error loading statistics:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate report
   */
  async generateReport(type, filters = {}, format = 'pdf') {
    try {
      if (!['pdf', 'csv', 'xlsx', 'json'].includes(format)) {
        throw new Error('Invalid format');
      }
      const report = await this.adminService.generateReport(type, filters, format);
      this.downloadFile(report, `Report_${type}_${new Date().toISOString().split('T')[0]}.${format}`);
      return { success: true };
    } catch (error) {
      console.error('Error generating report:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load attendance policies
   */
  async loadAttendancePolicies() {
    try {
      const policies = await this.adminService.getAttendancePolicies();
      return { success: true, data: policies };
    } catch (error) {
      console.error('Error loading policies:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update attendance policies
   */
  async updateAttendancePolicies(policies) {
    try {
      this.validatePolicies(policies);
      const result = await this.adminService.updateAttendancePolicies(policies);
      this.cache.invalidate('admin:policies');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error updating policies:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate subject data
   */
  validateSubjectData(data) {
    if (!data.code || !data.name) {
      throw new Error('Subject code and name are required');
    }
  }

  /**
   * Validate class data
   */
  validateClassData(data) {
    if (!data.name || !data.branch) {
      throw new Error('Class name and branch are required');
    }
  }

  /**
   * Validate policies
   */
  validatePolicies(policies) {
    if (policies.minimumPercentage < 0 || policies.minimumPercentage > 100) {
      throw new Error('Minimum percentage must be between 0 and 100');
    }
  }

  /**
   * Download file
   */
  downloadFile(data, filename) {
    const blob = new Blob([data], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Format statistics for display
   */
  formatStatistics(stats) {
    return {
      totalUsers: stats.totalUsers || 0,
      totalStudents: stats.totalStudents || 0,
      totalTeachers: stats.totalTeachers || 0,
      totalAdmins: stats.totalAdmins || 0,
      totalClasses: stats.totalClasses || 0,
      totalSubjects: stats.totalSubjects || 0,
      totalAttendanceRecords: stats.totalAttendanceRecords || 0,
      averageAttendance: stats.averageAttendance || 0,
      pendingApprovals: stats.pendingApprovals || 0,
      systemHealth: stats.systemHealth || 'HEALTHY',
    };
  }

  /**
   * Start auto-refresh
   */
  startAutoRefresh(interval = 30000) {
    this.refreshInterval = setInterval(async () => {
      try {
        await this.loadStatistics();
      } catch (error) {
        console.error('Error refreshing statistics:', error);
      }
    }, interval);
  }

  /**
   * Stop auto-refresh
   */
  stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  /**
   * Get dashboard info for debugging
   */
  getDashboardInfo() {
    return {
      user: this.currentUser,
      permissions: this.accessControl.getPermissions(),
      cacheStats: this.cache.getStats(),
      tokenInfo: this.tokenManager.getTokenInfo(),
    };
  }

  /**
   * Cleanup
   */
  destroy() {
    this.stopAutoRefresh();
    this.cache.invalidatePattern('^admin:');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AdminDashboard;
}
