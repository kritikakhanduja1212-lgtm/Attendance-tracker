/**
 * TeacherDashboard Component
 * Manages all teacher dashboard functionality including attendance marking, QR codes, and reports
 */
class TeacherDashboard {
  constructor(httpClient, cacheManager, tokenManager, accessControl, dataIsolation) {
    this.http = httpClient;
    this.cache = cacheManager;
    this.tokenManager = tokenManager;
    this.accessControl = accessControl;
    this.dataIsolation = dataIsolation;
    this.teacherService = new TeacherApiService(httpClient, cacheManager);
    this.currentUser = tokenManager.getUser();
    this.refreshInterval = null;
  }

  /**
   * Initialize dashboard
   */
  async initialize() {
    try {
      this.accessControl.enforceRole('TEACHER');
      await Promise.all([
        this.loadAssignedStudents(),
        this.loadAttendanceRecords(),
      ]);
      return { success: true };
    } catch (error) {
      console.error('Dashboard initialization error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load assigned students
   */
  async loadAssignedStudents(filters = {}) {
    try {
      const students = await this.teacherService.getAssignedStudents(filters);
      return { success: true, data: students };
    } catch (error) {
      console.error('Error loading assigned students:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Mark attendance for individual student
   */
  async markIndividualAttendance(rollNo, subjectId, date, status, remarks = '') {
    try {
      this.validateDate(date);
      const result = await this.teacherService.markAttendance(
        rollNo,
        subjectId,
        date,
        status,
        remarks
      );
      this.cache.invalidatePattern('teacher:attendance');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error marking attendance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Mark bulk attendance
   */
  async markBulkAttendance(subjectId, date, records) {
    try {
      this.validateDate(date);
      if (!Array.isArray(records) || records.length === 0) {
        throw new Error('No records to mark');
      }

      const result = await this.teacherService.markBulkAttendance(
        subjectId,
        date,
        records
      );
      this.cache.invalidatePattern('teacher:attendance');
      return { success: true, data: result };
    } catch (error) {
      console.error('Error marking bulk attendance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate QR code
   */
  async generateQRCode(subjectId, date) {
    try {
      const qrData = await this.teacherService.generateQRCode(subjectId, date);
      return { success: true, data: qrData };
    } catch (error) {
      console.error('Error generating QR code:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load attendance records
   */
  async loadAttendanceRecords(filters = {}, page = 1, limit = 10) {
    try {
      const records = await this.teacherService.getAttendanceRecords(
        filters,
        page,
        limit
      );
      return { success: true, data: records };
    } catch (error) {
      console.error('Error loading attendance records:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Export attendance report
   */
  async exportAttendanceReport(format = 'pdf', filters = {}) {
    try {
      if (!['pdf', 'csv', 'xlsx'].includes(format)) {
        throw new Error('Invalid export format');
      }
      const report = await this.teacherService.exportAttendanceReport(format, filters);
      this.downloadFile(report, `Attendance_Report_${new Date().toISOString().split('T')[0]}.${format}`);
      return { success: true };
    } catch (error) {
      console.error('Error exporting report:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load class information
   */
  async loadClassInformation(classId) {
    try {
      const classInfo = await this.teacherService.getClassInformation(classId);
      return { success: true, data: classInfo };
    } catch (error) {
      console.error('Error loading class information:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update class information
   */
  async updateClassInformation(classId, data) {
    try {
      const result = await this.teacherService.updateClassInformation(classId, data);
      this.cache.invalidate(`teacher:class:${classId}`);
      return { success: true, data: result };
    } catch (error) {
      console.error('Error updating class information:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Load student performance
   */
  async loadStudentPerformance(filters = {}) {
    try {
      const performance = await this.teacherService.getStudentPerformance(filters);
      return { success: true, data: performance };
    } catch (error) {
      console.error('Error loading student performance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate date is not in future
   */
  validateDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
      throw new Error('Cannot mark attendance for future dates');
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
   * Format attendance records for display
   */
  formatAttendanceRecords(records) {
    return records.map(record => ({
      ...record,
      statusClass: this.getStatusClass(record.status),
      formattedDate: new Date(record.date).toLocaleDateString(),
    }));
  }

  /**
   * Get status CSS class
   */
  getStatusClass(status) {
    switch (status?.toUpperCase()) {
      case 'PRESENT':
        return 'status-present';
      case 'ABSENT':
        return 'status-absent';
      case 'LATE':
        return 'status-late';
      default:
        return 'status-unknown';
    }
  }

  /**
   * Filter students by search term
   */
  filterStudents(students, searchTerm) {
    if (!searchTerm) return students;
    const term = searchTerm.toLowerCase();
    return students.filter(
      s =>
        s.name?.toLowerCase().includes(term) ||
        s.rollNumber?.toLowerCase().includes(term)
    );
  }

  /**
   * Sort students by column
   */
  sortStudents(students, column, direction = 'asc') {
    const sorted = [...students];
    sorted.sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }

  /**
   * Get performance status badge
   */
  getPerformanceStatusBadge(percentage) {
    if (percentage >= 75) {
      return { class: 'status-good', text: '✓ Good' };
    } else if (percentage >= 65) {
      return { class: 'status-warning', text: '⚠ Warning' };
    } else {
      return { class: 'status-danger', text: '✗ Critical' };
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
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
    this.cache.invalidatePattern('^teacher:');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TeacherDashboard;
}
