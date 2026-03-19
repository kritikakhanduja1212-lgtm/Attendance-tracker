/**
 * TeacherAttendanceRecordsSection Component
 * Displays teacher's attendance records with filtering
 */
class TeacherAttendanceRecordsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.records = [];
    this.filteredRecords = [];
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadAttendanceRecords();
      if (result.success) {
        this.records = result.data.data || [];
        this.filteredRecords = [...this.records];
        this.renderRecords();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderRecords() {
    if (this.filteredRecords.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No attendance records</div>';
      return;
    }

    const html = `
      <div class="records-section">
        <div class="records-header">
          <h3>Attendance Records</h3>
          <div class="records-controls">
            <input type="date" id="startDate" placeholder="Start Date" class="filter-input">
            <input type="date" id="endDate" placeholder="End Date" class="filter-input">
            <select id="statusFilter" class="filter-input">
              <option value="">All Status</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
            </select>
            <button class="action-btn secondary" id="exportBtn">Export Report</button>
          </div>
        </div>
        <div class="records-table-wrapper">
          <table class="records-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student Name</th>
                <th>Roll No</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.filteredRecords.map(r => this.renderRow(r)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderRow(record) {
    const statusClass = this.dashboard.getStatusClass(record.status);
    return `
      <tr>
        <td>${record.date || 'N/A'}</td>
        <td>${record.studentName || 'N/A'}</td>
        <td>${record.rollNumber || 'N/A'}</td>
        <td><span class="status-badge ${statusClass}">${record.status || 'N/A'}</span></td>
        <td>${record.remarks || '-'}</td>
        <td>
          <button class="action-btn small" onclick="alert('Edit record')">Edit</button>
        </td>
      </tr>
    `;
  }

  attachEventListeners() {
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    const statusFilter = document.getElementById('statusFilter');
    const exportBtn = document.getElementById('exportBtn');

    if (startDate) startDate.addEventListener('change', () => this.applyFilters());
    if (endDate) endDate.addEventListener('change', () => this.applyFilters());
    if (statusFilter) statusFilter.addEventListener('change', () => this.applyFilters());
    if (exportBtn) exportBtn.addEventListener('click', () => this.handleExport());
  }

  applyFilters() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    const status = document.getElementById('statusFilter')?.value;

    this.filteredRecords = this.records.filter(record => {
      if (startDate && record.date < startDate) return false;
      if (endDate && record.date > endDate) return false;
      if (status && record.status !== status) return false;
      return true;
    });

    this.renderRecords();
  }

  async handleExport() {
    const format = prompt('Export format (csv/pdf/xlsx):', 'csv');
    if (!format) return;

    try {
      const result = await this.dashboard.exportAttendanceReport(format);
      if (result.success) {
        alert('Report exported successfully');
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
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
  module.exports = TeacherAttendanceRecordsSection;
}
