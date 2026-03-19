/**
 * StudentDashboard Component
 * Manages all student dashboard functionality including profile, attendance, schedule, and notifications
 */
class StudentDashboard {
  constructor(httpClient, cacheManager, tokenManager, accessControl, dataIsolation) {
    this.http = httpClient;
    this.cache = cacheManager;
    this.tokenManager = tokenManager;
    this.accessControl = accessControl;
    this.dataIsolation = dataIsolation;
    this.studentService = new StudentApiService(httpClient, cacheManager);
    this.currentUser = tokenManager.getUser();
    this.refreshInterval = null;
  }

  /**
   * Initialize dashboard - load all data
   */
  async initialize() {
    try {
      // Validate access
      this.accessControl.enforceRole('STUDENT');

      // Load all dashboard sections
      await Promise.all([
        this.loadProfile(),
        this.loadAttendanceStatistics(),
        this.loadClassSchedule(),
        this.loadNotifications(),
      ]);

      // Start auto-refresh for statistics
      this.startAutoRefresh();

      return { success: true };
    } catch (error) {
      console.error('Dashboard initialization error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load and display student profile
   */
  async loadProfile() {
    try {
      const profile = await this.studentService.getProfile();

      // Validate data isolation
      this.dataIsolation.validateStudentDataAccess(profile.id);

      return {
        success: true,
        data: profile,
      };
    } catch (error) {
      console.error('Error loading profile:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Load attendance records with optional filtering
   */
  async loadAttendanceRecords(startDate = null, endDate = null, page = 1, limit = 10) {
    try {
      const records = await this.studentService.getAttendanceRecords(
        startDate,
        endDate,
        page,
        limit
      );

      // Validate data isolation for each record
      records.data?.forEach(record => {
        this.dataIsolation.validateAttendanceAccess(record);
      });

      return {
        success: true,
        data: records,
      };
    } catch (error) {
      console.error('Error loading attendance records:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Load attendance statistics
   */
  async loadAttendanceStatistics() {
    try {
      const stats = await this.studentService.getAttendanceStatistics();

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      console.error('Error loading attendance statistics:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Load class schedule
   */
  async loadClassSchedule() {
    try {
      const schedule = await this.studentService.getClassSchedule();

      return {
        success: true,
        data: schedule,
      };
    } catch (error) {
      console.error('Error loading class schedule:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Download attendance certificate
   */
  async downloadCertificate() {
    try {
      const certificate = await this.studentService.getCertificate();

      // Create blob and download
      const blob = new Blob([certificate], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance-certificate-${this.currentUser.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error('Error downloading certificate:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Load notifications
   */
  async loadNotifications(page = 1, limit = 10) {
    try {
      const notifications = await this.studentService.getNotifications(page, limit);

      return {
        success: true,
        data: notifications,
      };
    } catch (error) {
      console.error('Error loading notifications:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId) {
    try {
      await this.studentService.markNotificationAsRead(notificationId);
      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Filter attendance records by date range
   */
  async filterAttendanceByDateRange(startDate, endDate) {
    try {
      const records = await this.loadAttendanceRecords(startDate, endDate);
      return records;
    } catch (error) {
      console.error('Error filtering attendance:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Filter attendance records by subject
   */
  filterAttendanceBySubject(records, subjectName) {
    if (!records || !Array.isArray(records)) {
      return [];
    }

    return records.filter(
      record =>
        record.subject &&
        record.subject.toLowerCase().includes(subjectName.toLowerCase())
    );
  }

  /**
   * Export attendance records as CSV
   */
  exportAttendanceAsCSV(records) {
    if (!records || records.length === 0) {
      console.warn('No records to export');
      return;
    }

    // Prepare CSV headers
    const headers = ['Date', 'Subject', 'Status', 'Remarks'];
    const csvContent = [
      headers.join(','),
      ...records.map(record =>
        [
          record.date || '',
          record.subject || '',
          record.status || '',
          record.remarks || '',
        ].join(',')
      ),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-records-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Get attendance status badge
   */
  getAttendanceStatusBadge(percentage) {
    if (percentage >= 75) {
      return {
        class: 'status-good',
        text: '✓ Good attendance',
        color: '#166534',
      };
    } else if (percentage >= 65) {
      return {
        class: 'status-warning',
        text: '⚠ Attendance below 75%',
        color: '#92400e',
      };
    } else {
      return {
        class: 'status-danger',
        text: '✗ Critical attendance',
        color: '#991b1b',
      };
    }
  }

  /**
   * Format attendance statistics for display
   */
  formatStatistics(stats) {
    return {
      overallPercentage: stats.overallPercentage || 0,
      totalClasses: stats.totalClasses || 0,
      presentCount: stats.presentCount || 0,
      absentCount: stats.absentCount || 0,
      lateCount: stats.lateCount || 0,
      subjectWiseBreakdown: stats.subjectWiseBreakdown || [],
      monthlyTrend: stats.monthlyTrend || [],
    };
  }

  /**
   * Format class schedule for display
   */
  formatSchedule(schedule) {
    if (!schedule || !Array.isArray(schedule)) {
      return {};
    }

    const grouped = {};
    schedule.forEach(cls => {
      const day = cls.dayOfWeek || 'Unknown';
      if (!grouped[day]) {
        grouped[day] = [];
      }
      grouped[day].push({
        subject: cls.subject || '',
        teacher: cls.teacher || '',
        room: cls.room || '',
        time: cls.time || '',
        isToday: this.isToday(cls.date),
        isInProgress: this.isInProgress(cls.time),
      });
    });

    return grouped;
  }

  /**
   * Check if date is today
   */
  isToday(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  /**
   * Check if class is in progress
   */
  isInProgress(timeString) {
    if (!timeString) return false;
    const [startTime, endTime] = timeString.split('-');
    if (!startTime || !endTime) return false;

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    return currentTime >= startTime && currentTime <= endTime;
  }

  /**
   * Start auto-refresh for statistics
   */
  startAutoRefresh(interval = 60000) {
    // Refresh every 60 seconds
    this.refreshInterval = setInterval(async () => {
      try {
        await this.loadAttendanceStatistics();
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
   * Cleanup - stop auto-refresh and clear cache
   */
  destroy() {
    this.stopAutoRefresh();
    this.cache.invalidatePattern('^student:');
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StudentDashboard;
}
