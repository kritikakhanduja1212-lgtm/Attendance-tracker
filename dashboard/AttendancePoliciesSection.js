/**
 * AttendancePoliciesSection Component
 * Manages attendance policies
 */
class AttendancePoliciesSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.policies = null;
    this.isEditing = false;
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadAttendancePolicies();
      if (result.success) {
        this.policies = result.data;
        this.renderPolicies();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderPolicies() {
    const html = `
      <div class="policies-section">
        <div class="policies-header">
          <h3>Attendance Policies</h3>
          <button class="action-btn" id="editPoliciesBtn">Edit Policies</button>
        </div>
        ${this.isEditing ? this.renderEditForm() : this.renderPoliciesView()}
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderPoliciesView() {
    return `
      <div class="policies-view">
        <div class="policy-item">
          <label>Minimum Attendance Percentage</label>
          <p class="policy-value">${this.policies.minimumPercentage || 75}%</p>
        </div>
        <div class="policy-item">
          <label>Late Marking Threshold (minutes)</label>
          <p class="policy-value">${this.policies.lateThreshold || 15} minutes</p>
        </div>
        <div class="policy-item">
          <label>Absence Notification Threshold</label>
          <p class="policy-value">${this.policies.absenceThreshold || 3} absences</p>
        </div>
        <div class="policy-item">
          <label>Last Updated</label>
          <p class="policy-value">${new Date(this.policies.updatedAt).toLocaleDateString()}</p>
        </div>
      </div>
    `;
  }

  renderEditForm() {
    return `
      <form class="policies-form" id="policiesForm">
        <div class="form-group">
          <label>Minimum Attendance Percentage (0-100)</label>
          <input type="number" id="minimumPercentage" min="0" max="100" value="${this.policies.minimumPercentage || 75}" required>
        </div>
        <div class="form-group">
          <label>Late Marking Threshold (minutes)</label>
          <input type="number" id="lateThreshold" min="0" value="${this.policies.lateThreshold || 15}" required>
        </div>
        <div class="form-group">
          <label>Absence Notification Threshold</label>
          <input type="number" id="absenceThreshold" min="0" value="${this.policies.absenceThreshold || 3}" required>
        </div>
        <button type="submit" class="action-btn">Save Policies</button>
        <button type="button" class="action-btn secondary" id="cancelEditBtn">Cancel</button>
      </form>
    `;
  }

  attachEventListeners() {
    const editBtn = document.getElementById('editPoliciesBtn');
    const form = document.getElementById('policiesForm');
    const cancelBtn = document.getElementById('cancelEditBtn');

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        this.isEditing = true;
        this.render();
      });
    }

    if (form) {
      form.addEventListener('submit', e => this.handleSubmit(e));
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.isEditing = false;
        this.render();
      });
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const policies = {
      minimumPercentage: parseInt(document.getElementById('minimumPercentage').value),
      lateThreshold: parseInt(document.getElementById('lateThreshold').value),
      absenceThreshold: parseInt(document.getElementById('absenceThreshold').value),
    };

    try {
      const result = await this.dashboard.updateAttendancePolicies(policies);
      if (result.success) {
        alert('Policies updated successfully');
        this.isEditing = false;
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
  module.exports = AttendancePoliciesSection;
}
