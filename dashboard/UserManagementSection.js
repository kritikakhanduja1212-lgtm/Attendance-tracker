/**
 * UserManagementSection Component
 * Manages all users in the system
 */
class UserManagementSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.users = [];
    this.filteredUsers = [];
    this.roleFilter = '';
    this.statusFilter = '';
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadAllUsers();
      if (result.success) {
        this.users = result.data.data || [];
        this.filteredUsers = [...this.users];
        this.renderUsers();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderUsers() {
    if (this.filteredUsers.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No users found</div>';
      return;
    }

    const stats = this.calculateStats();
    const html = `
      <div class="users-section">
        <div class="users-header">
          <h3>User Management</h3>
          <div class="user-stats">
            <span class="stat">Total: ${stats.total}</span>
            <span class="stat">Students: ${stats.students}</span>
            <span class="stat">Teachers: ${stats.teachers}</span>
            <span class="stat">Admins: ${stats.admins}</span>
          </div>
        </div>
        <div class="users-filters">
          <select id="roleFilter" class="filter-input">
            <option value="">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="TEACHER">Teacher</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select id="statusFilter" class="filter-input">
            <option value="">All Status</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div class="users-table-wrapper">
          <table class="users-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.filteredUsers.map(u => this.renderRow(u)).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderRow(user) {
    const statusClass = user.status === 'APPROVED' ? 'status-good' : 'status-warning';
    const accountClass = user.active ? 'status-good' : 'status-danger';
    return `
      <tr>
        <td>${user.username || 'N/A'}</td>
        <td>${user.email || 'N/A'}</td>
        <td><span class="role-badge">${user.role || 'N/A'}</span></td>
        <td><span class="status-badge ${statusClass}">${user.status || 'N/A'}</span></td>
        <td><span class="status-badge ${accountClass}">${user.active ? 'Active' : 'Inactive'}</span></td>
        <td>
          <button class="action-btn small" onclick="alert('View details')">Details</button>
          ${user.active ? '<button class="action-btn small secondary" onclick="alert(\'Deactivate\')">Deactivate</button>' : ''}
        </td>
      </tr>
    `;
  }

  calculateStats() {
    return {
      total: this.users.length,
      students: this.users.filter(u => u.role === 'STUDENT').length,
      teachers: this.users.filter(u => u.role === 'TEACHER').length,
      admins: this.users.filter(u => u.role === 'ADMIN').length,
    };
  }

  attachEventListeners() {
    const roleFilter = document.getElementById('roleFilter');
    const statusFilter = document.getElementById('statusFilter');

    if (roleFilter) {
      roleFilter.addEventListener('change', e => {
        this.roleFilter = e.target.value;
        this.applyFilters();
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener('change', e => {
        this.statusFilter = e.target.value;
        this.applyFilters();
      });
    }
  }

  applyFilters() {
    this.filteredUsers = this.users.filter(user => {
      if (this.roleFilter && user.role !== this.roleFilter) return false;
      if (this.statusFilter && user.status !== this.statusFilter) return false;
      return true;
    });

    this.renderUsers();
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = UserManagementSection;
}
