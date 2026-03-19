/**
 * AttendanceRecordsSection Component
 * Handles attendance records display with filtering and export
 */
class AttendanceRecordsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.records = [];
    this.filteredRecords = [];
    this.currentPage = 1;
    this.pageSize = 10;
  }

  /**
   * Render attendance records section
   */
  async render() {
    this.showLoading();

    try {
      const result = await this.dashboard.loadAttendanceRecords(null, null, 1, 10);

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

  /**
   * Render records table
   */
  renderRecords() {
    if (this.filteredRecords.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <p class="empty-icon">📋</p>
          <p class="empty-text">No attendance records found</p>
        </div>
      `;
      return;
    }

    const tableHTML = `
      <div class="records-section">
        <div class="records-header">
          <h3>Attendance Records</h3>
          <div class="records-controls">
            <input type="date" id="startDateFilter" placeholder="Start Date" class="filter-input">
            <input type="date" id="endDateFilter" placeholder="End Date" class="filter-input">
            <input type="text" id="subjectFilter" placeholder="Filter by subject" class="filter-input">
            <button id="exportBtn" class="action-btn secondary">Export CSV</button>
          </div>
        </div>

        <div class="records-table-wrapper">
          <table class="records-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${this.filteredRecords.map(record => this.renderTableRow(record)).join('')}
            </tbody>
          </table>
        </div>

        <div class="records-pagination">
          <button id="prevBtn" class="pagination-btn">← Previous</button>
          <span id="pageInfo" class="page-info">Page 1</span>
          <button id="nextBtn" class="pagination-btn">Next →</button>
        </div>
      </div>
    `;

    this.container.innerHTML = tableHTML;
    this.attachEventListeners();
  }

  /**
   * Render table row
   */
  renderTableRow(record) {
    const statusClass = this.getStatusClass(record.status);
    return `
      <tr>
        <td>${record.date || 'N/A'}</td>
        <td>${record.subject || 'N/A'}</td>
        <td><span class="status-badge ${statusClass}">${record.status || 'N/A'}</span></td>
        <td>${record.remarks || '-'}</td>
      </tr>
    `;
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
   * Attach event listeners
   */
  attachEventListeners() {
    const startDateFilter = document.getElementById('startDateFilter');
    const endDateFilter = document.getElementById('endDateFilter');
    const subjectFilter = document.getElementById('subjectFilter');
    const exportBtn = document.getElementById('exportBtn');

    if (startDateFilter) {
      startDateFilter.addEventListener('change', () => this.applyFilters());
    }
    if (endDateFilter) {
      endDateFilter.addEventListener('change', () => this.applyFilters());
    }
    if (subjectFilter) {
      subjectFilter.addEventListener('input', () => this.applyFilters());
    }
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.handleExport());
    }
  }

  /**
   * Apply filters
   */
  applyFilters() {
    const startDate = document.getElementById('startDateFilter')?.value;
    const endDate = document.getElementById('endDateFilter')?.value;
    const subject = document.getElementById('subjectFilter')?.value;

    this.filteredRecords = this.records.filter(record => {
      if (startDate && record.date < startDate) return false;
      if (endDate && record.date > endDate) return false;
      if (subject && !record.subject?.toLowerCase().includes(subject.toLowerCase())) {
        return false;
      }
      return true;
    });

    this.currentPage = 1;
    this.renderRecords();
  }

  /**
   * Handle export
   */
  handleExport() {
    this.dashboard.exportAttendanceAsCSV(this.filteredRecords);
  }

  /**
   * Show loading state
   */
  showLoading() {
    this.container.innerHTML = `
      <div class="loading-skeleton">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div>
    `;
  }

  /**
   * Show error message
   */
  showError(message) {
    this.container.innerHTML = `
      <div class="error-message">
        <span class="error-icon">✕</span>
        <p>${message}</p>
      </div>
    `;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AttendanceRecordsSection;
}
