/**
 * SubjectManagementSection Component
 * Manages subjects
 */
class SubjectManagementSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.subjects = [];
    this.showForm = false;
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadSubjects();
      if (result.success) {
        this.subjects = result.data.data || [];
        this.renderSubjects();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderSubjects() {
    if (this.subjects.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No subjects</div>';
      return;
    }

    const html = `
      <div class="subjects-section">
        <div class="subjects-header">
          <h3>Subject Management</h3>
          <button class="action-btn" id="addSubjectBtn">Add Subject</button>
        </div>
        ${this.showForm ? this.renderForm() : ''}
        <div class="subjects-table-wrapper">
          <table class="subjects-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>Credits</th>
                <th>Teacher</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.subjects.map(s => this.renderRow(s)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderForm() {
    return `
      <form class="subject-form" id="subjectForm">
        <div class="form-group">
          <label>Code</label>
          <input type="text" id="subjectCode" required>
        </div>
        <div class="form-group">
          <label>Name</label>
          <input type="text" id="subjectName" required>
        </div>
        <div class="form-group">
          <label>Branch</label>
          <input type="text" id="subjectBranch" required>
        </div>
        <div class="form-group">
          <label>Semester</label>
          <input type="number" id="subjectSemester" required>
        </div>
        <div class="form-group">
          <label>Credits</label>
          <input type="number" id="subjectCredits" required>
        </div>
        <button type="submit" class="action-btn">Create Subject</button>
        <button type="button" class="action-btn secondary" id="cancelBtn">Cancel</button>
      </form>
    `;
  }

  renderRow(subject) {
    return `
      <tr>
        <td>${subject.code || 'N/A'}</td>
        <td>${subject.name || 'N/A'}</td>
        <td>${subject.branch || 'N/A'}</td>
        <td>${subject.semester || 'N/A'}</td>
        <td>${subject.credits || 'N/A'}</td>
        <td>${subject.teacher || 'Unassigned'}</td>
        <td>
          <button class="action-btn small" onclick="alert('Assign teacher')">Assign</button>
          <button class="action-btn small secondary" onclick="alert('Deactivate')">Deactivate</button>
        </td>
      </tr>
    `;
  }

  attachEventListeners() {
    const addBtn = document.getElementById('addSubjectBtn');
    const form = document.getElementById('subjectForm');
    const cancelBtn = document.getElementById('cancelBtn');

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        this.showForm = true;
        this.render();
      });
    }

    if (form) {
      form.addEventListener('submit', e => this.handleSubmit(e));
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.showForm = false;
        this.render();
      });
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const data = {
      code: document.getElementById('subjectCode').value,
      name: document.getElementById('subjectName').value,
      branch: document.getElementById('subjectBranch').value,
      semester: parseInt(document.getElementById('subjectSemester').value),
      credits: parseInt(document.getElementById('subjectCredits').value),
    };

    try {
      const result = await this.dashboard.createSubject(data);
      if (result.success) {
        alert('Subject created successfully');
        this.showForm = false;
        await this.render();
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
  module.exports = SubjectManagementSection;
}
