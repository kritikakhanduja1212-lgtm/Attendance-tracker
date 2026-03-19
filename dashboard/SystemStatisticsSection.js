/**
 * SystemStatisticsSection Component
 * Displays system-wide statistics
 */
class SystemStatisticsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.stats = null;
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadStatistics();
      if (result.success) {
        this.stats = this.dashboard.formatStatistics(result.data);
        this.renderStatistics();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderStatistics() {
    const healthClass = this.getHealthClass(this.stats.systemHealth);
    const html = `
      <div class="statistics-section">
        <div class="stats-grid">
          <div class="stat-card">
            <p class="stat-label">Total Users</p>
            <p class="stat-value">${this.stats.totalUsers}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Students</p>
            <p class="stat-value">${this.stats.totalStudents}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Teachers</p>
            <p class="stat-value">${this.stats.totalTeachers}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Admins</p>
            <p class="stat-value">${this.stats.totalAdmins}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Classes</p>
            <p class="stat-value">${this.stats.totalClasses}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Subjects</p>
            <p class="stat-value">${this.stats.totalSubjects}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Attendance Records</p>
            <p class="stat-value">${this.stats.totalAttendanceRecords}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Avg Attendance</p>
            <p class="stat-value">${this.stats.averageAttendance.toFixed(1)}%</p>
          </div>
          <div class="stat-card warning">
            <p class="stat-label">Pending Approvals</p>
            <p class="stat-value">${this.stats.pendingApprovals}</p>
          </div>
          <div class="stat-card ${healthClass}">
            <p class="stat-label">System Health</p>
            <p class="stat-value">${this.stats.systemHealth}</p>
          </div>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
  }

  getHealthClass(health) {
    switch (health) {
      case 'HEALTHY':
        return 'healthy';
      case 'WARNING':
        return 'warning';
      case 'CRITICAL':
        return 'critical';
      default:
        return '';
    }
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SystemStatisticsSection;
}
