/**
 * PendingApprovalsSection Component
 * Displays and manages pending user approvals
 */
class PendingApprovalsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.approvals = [];
    this.selectedUsers = new Set();
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadPendingApprovals();
      if (result.success) {
        this.approvals = result.data.data || [];
        this.renderApprovals();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderApprovals() {
    if (this.approvals.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <p class="empty-icon">✓</p>
          <p class="empty-text">No pending approvals</p>
        </div>
      `;
      return;
    }

    const html = `
      <div class="approvals-section">
        <div class="approvals-header">
          <h3>Pending Approvals (${this.approvals.length})</h3>
          <div class="bulk-actions">
            <button class="action-btn secondary" id="approveAllBtn">Approve All</button>
            <button class="action-btn secondary" id="rejectAllBtn">Reject All</button>
          </div>
        </div>
        <div class="approvals-table-wrapper">
          <table class="approvals-table">
            <thead>
              <tr>
                <th><input type="checkbox" id="selectAllCheckbox"></th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Registration Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.approvals.map(a => this.renderRow(a)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderRow(approval) {
    return `
      <tr>
        <td><input type="checkbox" class="user-checkbox" data-id="${approval.id}"></td>
        <td>${approval.username || 'N/A'}</td>
        <td>${approval.email || 'N/A'}</td>
        <td><span class="role-badge">${approval.role || 'N/A'}</span></td>
        <td>${new Date(approval.registrationDate).toLocaleDateString()}</td>
        <td>
          <button class="action-btn small" onclick="alert('Approve')">Approve</button>
          <button class="action-btn small secondary" onclick="alert('Reject')">Reject</button>
        </td>
      </tr>
    `;
  }

  attachEventListeners() {
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    const userCheckboxes = this.container.querySelectorAll('.user-checkbox');

    if (selectAllCheckbox) {
      selectAllCheckbox.addEventListener('change', e => {
        userCheckboxes.forEach(cb => {
          cb.checked = e.target.checked;
          if (e.target.checked) {
            this.selectedUsers.add(cb.dataset.id);
          } else {
            this.selectedUsers.delete(cb.dataset.id);
          }
        });
      });
    }

    userCheckboxes.forEach(cb => {
      cb.addEventListener('change', e => {
        if (e.target.checked) {
          this.selectedUsers.add(e.target.dataset.id);
        } else {
          this.selectedUsers.delete(e.target.dataset.id);
        }
      });
    });

    const approveAllBtn = document.getElementById('approveAllBtn');
    const rejectAllBtn = document.getElementById('rejectAllBtn');

    if (approveAllBtn) {
      approveAllBtn.addEventListener('click', () => this.handleBulkApprove());
    }
    if (rejectAllBtn) {
      rejectAllBtn.addEventListener('click', () => this.handleBulkReject());
    }
  }

  async handleBulkApprove() {
    if (this.selectedUsers.size === 0) {
      alert('Please select users to approve');
      return;
    }

    for (const userId of this.selectedUsers) {
      try {
        await this.dashboard.approveUser(userId);
      } catch (error) {
        console.error(`Error approving user ${userId}:`, error);
      }
    }

    this.selectedUsers.clear();
    await this.render();
  }

  async handleBulkReject() {
    if (this.selectedUsers.size === 0) {
      alert('Please select users to reject');
      return;
    }

    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    for (const userId of this.selectedUsers) {
      try {
        await this.dashboard.rejectUser(userId, reason);
      } catch (error) {
        console.error(`Error rejecting user ${userId}:`, error);
      }
    }

    this.selectedUsers.clear();
    await this.render();
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PendingApprovalsSection;
}
