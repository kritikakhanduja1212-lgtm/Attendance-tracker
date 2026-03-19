/**
 * AttendanceStatisticsSection Component
 * Displays attendance statistics and charts
 */
class AttendanceStatisticsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.stats = null;
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadAttendanceStatistics();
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
    const badge = this.dashboard.getAttendanceStatusBadge(this.stats.overallPercentage);
    const html = `
      <div class="statistics-section">
        <div class="stat-card main">
          <div class="stat-value ${badge.class}">${this.stats.overallPercentage}%</div>
          <p class="stat-label">Overall Attendance</p>
          <span class="stat-badge ${badge.class}">${badge.text}</span>
        </div>
        <div class="stat-card">
          <div class="stat-value">${this.stats.totalClasses}</div>
          <p class="stat-label">Total Classes</p>
        </div>
        <div class="stat-card">
          <div class="stat-value present">${this.stats.presentCount}</div>
          <p class="stat-label">Present</p>
        </div>
        <div class="stat-card">
          <div class="stat-value absent">${this.stats.absentCount}</div>
          <p class="stat-label">Absent</p>
        </div>
        <div class="stat-card">
          <div class="stat-value late">${this.stats.lateCount}</div>
          <p class="stat-label">Late</p>
        </div>
      </div>
      ${this.renderSubjectBreakdown()}
    `;
    this.container.innerHTML = html;
  }

  renderSubjectBreakdown() {
    if (!this.stats.subjectWiseBreakdown || this.stats.subjectWiseBreakdown.length === 0) {
      return '';
    }
    const rows = this.stats.subjectWiseBreakdown
      .map(
        s => `
      <tr>
        <td>${s.subject}</td>
        <td>${s.percentage}%</td>
        <td>${s.present}/${s.total}</td>
      </tr>
    `
      )
      .join('');
    return `
      <div class="subject-breakdown">
        <h4>Subject-wise Breakdown</h4>
        <table>
          <thead><tr><th>Subject</th><th>Percentage</th><th>Present/Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AttendanceStatisticsSection;
}
