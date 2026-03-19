/**
 * ParentDashboard Component
 * Manages parent dashboard functionality for viewing children's attendance
 */
class ParentDashboard {
  constructor(httpClient, cacheManager, tokenManager, accessControl, dataIsolation) {
    this.http = httpClient;
    this.cache = cacheManager;
    this.tokenManager = tokenManager;
    this.accessControl = accessControl;
    this.dataIsolation = dataIsolation;
    this.parentService = new ParentApiService(httpClient, cacheManager);
    this.currentUser = tokenManager.getUser();
    this.selectedChild = null;
  }

  /**
   * Initialize dashboard
   */
  async initialize() {
    try {
      this.accessControl.enforceRole('PARENT');
      const result = await this.loadChildren();
      if (result.success && result.data.length > 0) {
        this.selectedChild = result.data[0];
        await this.loadChildAttendance(this.selectedChild.id);
      }
      return { success: true };
    } catch (error) {
      console.error('Dashboard initialization error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load children linked to parent
   */
  async loadChildren() {
    try {
      const children = await this.parentService.getChildren();
      return { success: true, data: children.data || [] };
    } catch (error) {
      console.error('Error loading children:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load child's attendance
   */
  async loadChildAttendance(childId, startDate = null, endDate = null) {
    try {
      const attendance = await this.parentService.getChildAttendance(
        childId,
        startDate,
        endDate
      );
      return { success: true, data: attendance };
    } catch (error) {
      console.error('Error loading child attendance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load child's notifications
   */
  async loadChildNotifications(childId, page = 1, limit = 10) {
    try {
      const notifications = await this.parentService.getChildNotifications(
        childId,
        page,
        limit
      );
      return { success: true, data: notifications };
    } catch (error) {
      console.error('Error loading child notifications:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load child's performance
   */
  async loadChildPerformance(childId) {
    try {
      const performance = await this.parentService.getChildPerformance(childId);
      return { success: true, data: performance };
    } catch (error) {
      console.error('Error loading child performance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Switch to different child
   */
  switchChild(childId) {
    const children = this.loadChildren();
    const child = children.find(c => c.id === childId);
    if (child) {
      this.selectedChild = child;
      return { success: true };
    }
    return { success: false, error: 'Child not found' };
  }

  /**
   * Get attendance status badge
   */
  getAttendanceStatusBadge(percentage) {
    if (percentage >= 75) {
      return { class: 'status-good', text: '✓ Good' };
    } else if (percentage >= 65) {
      return { class: 'status-warning', text: '⚠ Warning' };
    } else {
      return { class: 'status-danger', text: '✗ Critical' };
    }
  }

  /**
   * Format attendance data for display
   */
  formatAttendanceData(data) {
    return {
      percentage: data.percentage || 0,
      totalClasses: data.totalClasses || 0,
      presentCount: data.presentCount || 0,
      absentCount: data.absentCount || 0,
      lateCount: data.lateCount || 0,
      records: data.records || [],
      trend: data.trend || [],
    };
  }

  /**
   * Get dashboard info for debugging
   */
  getDashboardInfo() {
    return {
      user: this.currentUser,
      selectedChild: this.selectedChild,
      permissions: this.accessControl.getPermissions(),
      cacheStats: this.cache.getStats(),
      tokenInfo: this.tokenManager.getTokenInfo(),
    };
  }

  /**
   * Cleanup
   */
  destroy() {
    this.cache.invalidatePattern('^parent:');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ParentDashboard;
}
