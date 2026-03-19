/**
 * ChildAttendanceSection Component
 * Displays child's attendance records and statistics
 */
class ChildAttendanceSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.attendance = null;
  }

  async render() {
    if (!this.dashboard.selectedChild) {
      this.container.innerHTML = '<div class="empty-state">Please select a child</div>';
      return;
    }

    this.showLoading();
    try {
      const result = await this.dashboard.loadChildAttendance(
        this.dashboard.selectedChild.id
      );
      if (result.success) {
        this.attendance = this.dashboard.formatAttendanceData(result.data);
        this.renderAttendance();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderAttendance() {
    const badge = this.dashboard.getAttendanceStatusBadge(this.attendance.percentage);
    const warningClass = this.attendance.percentage < 75 ? 'warning' : '';

    const html = `
      <div class="attendance-section ${warningClass}">
        <div class="attendance-header">
          <h3>${this.dashboard.selectedChild.name}'s Attendance</h3>
        </div>

        ${this.attendance.percentage < 75 ? this.renderWarning() : ''}

        <div class="attendance-stats">
          <div class="stat-card main">
            <div class="stat-value ${badge.class}">${this.attendance.percentage}%</div>
            <p class="stat-label">Overall Attendance</p>
            <span class="stat-badge ${badge.class}">${badge.text}</span>
          </div>
          <div class="stat-card">
            <div class="stat-value">${this.attendance.totalClasses}</div>
            <p class="stat-label">Total Classes</p>
          </div>
          <div class="stat-card">
            <div class="stat-value present">${this.attendance.presentCount}</div>
            <p class="stat-label">Present</p>
          </div>
          <div class="stat-card">
            <div class="stat-value absent">${this.attendance.absentCount}</div>
            <p class="stat-label">Absent</p>
          </div>
          <div class="stat-card">
            <div class="stat-value late">${this.attendance.lateCount}</div>
            <p class="stat-label">Late</p>
          </div>
        </div>

        ${this.renderRecordsTable()}
      </div>
    `;
    this.container.innerHTML = html;
  }

  renderWarning() {
    return `
      <div class="warning-banner">
        <span class="warning-icon">⚠</span>
        <div class="warning-content">
          <p class="warning-title">Low Attendance Alert</p>
          <p class="warning-text">Your child's attendance is below 75%. Please ensure regular attendance.</p>
        </div>
      </div>
    `;
  }

  renderRecordsTable() {
    if (!this.attendance.records || this.attendance.records.length === 0) {
      return '<div class="empty-state">No attendance records</div>';
    }

    const rows = this.attendance.records
      .map(
        record => `
      <tr>
        <td>${record.date || 'N/A'}</td>
        <td>${record.subject || 'N/A'}</td>
        <td><span class="status-badge ${this.getStatusClass(record.status)}">${record.status || 'N/A'}</span></td>
      </tr>
    `
      )
      .join('');

    return `
      <div class="records-section">
        <h4>Recent Records</h4>
        <table class="records-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Subject</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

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

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChildAttendanceSection;
}
