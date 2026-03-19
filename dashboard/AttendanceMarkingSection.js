/**
 * AttendanceMarkingSection Component
 * Handles individual and bulk attendance marking
 */
class AttendanceMarkingSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.markingMode = 'individual';
    this.selectedStudents = new Set();
  }

  render() {
    const html = `
      <div class="marking-section">
        <div class="marking-header">
          <h3>Mark Attendance</h3>
          <div class="mode-toggle">
            <button class="mode-btn active" data-mode="individual">Individual</button>
            <button class="mode-btn" data-mode="bulk">Bulk</button>
          </div>
        </div>
        <div class="marking-content" id="markingContent">
          ${this.renderIndividualMode()}
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderIndividualMode() {
    return `
      <form class="marking-form" id="individualForm">
        <div class="form-group">
          <label>Student</label>
          <select id="studentSelect" required>
            <option value="">Select a student</option>
          </select>
        </div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="attendanceDate" required>
        </div>
        <div class="form-group">
          <label>Status</label>
          <select id="statusSelect" required>
            <option value="">Select status</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LATE">Late</option>
          </select>
        </div>
        <div class="form-group">
          <label>Remarks (Optional)</label>
          <textarea id="remarksInput" placeholder="Add any remarks"></textarea>
        </div>
        <button type="submit" class="action-btn">Mark Attendance</button>
      </form>
    `;
  }

  renderBulkMode() {
    return `
      <div class="bulk-marking">
        <div class="bulk-header">
          <div class="form-group">
            <label>Date</label>
            <input type="date" id="bulkDate" required>
          </div>
          <div class="bulk-actions">
            <button class="action-btn" id="markPresentBtn">Mark Selected as Present</button>
            <button class="action-btn secondary" id="markAbsentBtn">Mark Selected as Absent</button>
          </div>
        </div>
        <div class="students-checklist" id="studentsChecklist">
          Loading students...
        </div>
        <div class="bulk-summary" id="bulkSummary"></div>
      </div>
    `;
  }

  attachEventListeners() {
    const modeBtns = this.container.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', e => this.switchMode(e.target.dataset.mode));
    });

    const form = document.getElementById('individualForm');
    if (form) {
      form.addEventListener('submit', e => this.handleIndividualSubmit(e));
    }
  }

  switchMode(mode) {
    this.markingMode = mode;
    const content = document.getElementById('markingContent');
    const modeBtns = this.container.querySelectorAll('.mode-btn');

    modeBtns.forEach(btn => btn.classList.remove('active'));
    this.container.querySelector(`[data-mode="${mode}"]`).classList.add('active');

    if (mode === 'individual') {
      content.innerHTML = this.renderIndividualMode();
    } else {
      content.innerHTML = this.renderBulkMode();
    }

    this.attachEventListeners();
  }

  async handleIndividualSubmit(e) {
    e.preventDefault();

    const rollNo = document.getElementById('studentSelect').value;
    const date = document.getElementById('attendanceDate').value;
    const status = document.getElementById('statusSelect').value;
    const remarks = document.getElementById('remarksInput').value;

    if (!rollNo || !date || !status) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const result = await this.dashboard.markIndividualAttendance(
        rollNo,
        1, // subjectId - would come from context
        date,
        status,
        remarks
      );

      if (result.success) {
        alert('Attendance marked successfully');
        document.getElementById('individualForm').reset();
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
  module.exports = AttendanceMarkingSection;
}
