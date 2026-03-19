/**
 * AssignedStudentsSection Component
 * Displays and manages assigned students list
 */
class AssignedStudentsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.students = [];
    this.filteredStudents = [];
    this.sortColumn = 'name';
    this.sortDirection = 'asc';
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadAssignedStudents();
      if (result.success) {
        this.students = result.data.data || [];
        this.filteredStudents = [...this.students];
        this.renderStudents();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderStudents() {
    if (this.filteredStudents.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No students assigned</div>';
      return;
    }

    const html = `
      <div class="students-section">
        <div class="students-header">
          <h3>Assigned Students (${this.filteredStudents.length})</h3>
          <input type="text" id="searchInput" placeholder="Search by name or roll number" class="search-input">
        </div>
        <div class="students-table-wrapper">
          <table class="students-table">
            <thead>
              <tr>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'rollNumber'}))">Roll No</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'name'}))">Name</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'branch'}))">Branch</th>
                <th onclick="this.dispatchEvent(new CustomEvent('sort', {detail: 'semester'}))">Semester</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.filteredStudents.map(s => this.renderStudentRow(s)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderStudentRow(student) {
    return `
      <tr>
        <td>${student.rollNumber || 'N/A'}</td>
        <td>${student.name || 'N/A'}</td>
        <td>${student.branch || 'N/A'}</td>
        <td>${student.semester || 'N/A'}</td>
        <td>${student.email || 'N/A'}</td>
        <td>
          <button class="action-btn small" onclick="alert('View attendance history')">History</button>
          <button class="action-btn small" onclick="alert('Mark attendance')">Mark</button>
        </td>
      </tr>
    `;
  }

  attachEventListeners() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', e => this.handleSearch(e.target.value));
    }
  }

  handleSearch(searchTerm) {
    this.filteredStudents = this.dashboard.filterStudents(this.students, searchTerm);
    this.renderStudents();
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AssignedStudentsSection;
}
