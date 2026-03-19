/**
 * StudentPerformanceSection Component
 * Displays student performance metrics
 */
class StudentPerformanceSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.performance = [];
    this.sortColumn = 'attendance';
    this.sortDirection = 'desc';
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadStudentPerformance();
      if (result.success) {
        this.performance = result.data.data || [];
        this.renderPerformance();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderPerformance() {
    if (this.performance.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No performance data</div>';
      return;
    }

    const summary = this.calculateSummary();
    const html = `
      <div class="performance-section">
        <div class="performance-header">
          <h3>Student Performance</h3>
        </div>
        ${this.renderSummary(summary)}
        <div class="performance-table-wrapper">
          <table class="performance-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Roll No</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'attendance'}))">Attendance %</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'participation'}))">Participation</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'assignment'}))">Assignment %</th>
              </tr>
            </thead>
            <tbody>
              ${this.performance.map(p => this.renderRow(p)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
  }

  renderSummary(summary) {
    return `
      <div class="performance-summary">
        <div class="summary-card">
          <p class="summary-label">Average Attendance</p>
          <p class="summary-value">${summary.avgAttendance.toFixed(1)}%</p>
        </div>
        <div class="summary-card">
          <p class="summary-label">Average Participation</p>
          <p class="summary-value">${summary.avgParticipation.toFixed(1)}</p>
        </div>
        <div class="summary-card">
          <p class="summary-label">Average Assignment</p>
          <p class="summary-value">${summary.avgAssignment.toFixed(1)}%</p>
        </div>
        <div class="summary-card">
          <p class="summary-label">At Risk Students</p>
          <p class="summary-value danger">${summary.atRisk}</p>
        </div>
      </div>
    `;
  }

  renderRow(perf) {
    const badge = this.dashboard.getPerformanceStatusBadge(perf.attendance);
    return `
      <tr>
        <td>${perf.studentName || 'N/A'}</td>
        <td>${perf.rollNumber || 'N/A'}</td>
        <td><span class="status-badge ${badge.class}">${perf.attendance}%</span></td>
        <td>${perf.participation || 0}</td>
        <td>${perf.assignment || 0}%</td>
      </tr>
    `;
  }

  calculateSummary() {
    const total = this.performance.length;
    if (total === 0) {
      return {
        avgAttendance: 0,
        avgParticipation: 0,
        avgAssignment: 0,
        atRisk: 0,
      };
    }

    const sum = this.performance.reduce(
      (acc, p) => ({
        attendance: acc.attendance + (p.attendance || 0),
        participation: acc.participation + (p.participation || 0),
        assignment: acc.assignment + (p.assignment || 0),
        atRisk: acc.atRisk + (p.attendance < 75 ? 1 : 0),
      }),
      { attendance: 0, participation: 0, assignment: 0, atRisk: 0 }
    );

    return {
      avgAttendance: sum.attendance / total,
      avgParticipation: sum.participation / total,
      avgAssignment: sum.assignment / total,
      atRisk: sum.atRisk,
    };
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StudentPerformanceSection;
}
