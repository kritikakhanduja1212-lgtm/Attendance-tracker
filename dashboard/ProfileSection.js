/**
 * ProfileSection Component
 * Handles student profile display and management
 */
class ProfileSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.profile = null;
    this.isLoading = false;
  }

  /**
   * Render profile section
   */
  async render() {
    this.showLoading();

    try {
      const result = await this.dashboard.loadProfile();

      if (result.success) {
        this.profile = result.data;
        this.renderProfile();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  /**
   * Render profile data
   */
  renderProfile() {
    if (!this.profile) {
      this.showError('No profile data available');
      return;
    }

    const incompleteFields = this.getIncompleteFields();

    this.container.innerHTML = `
      <div class="profile-section">
        <div class="profile-header">
          <div class="profile-avatar">
            <span class="avatar-initials">${this.getInitials(this.profile.name)}</span>
          </div>
          <div class="profile-info">
            <h2 class="profile-name">${this.profile.name || 'N/A'}</h2>
            <p class="profile-role">Student</p>
          </div>
        </div>

        ${incompleteFields.length > 0 ? this.renderIncompleteWarning(incompleteFields) : ''}

        <div class="profile-details">
          <div class="profile-field">
            <label>Roll Number</label>
            <p>${this.profile.rollNumber || 'N/A'}</p>
          </div>
          <div class="profile-field">
            <label>Branch</label>
            <p>${this.profile.branch || 'N/A'}</p>
          </div>
          <div class="profile-field">
            <label>Batch</label>
            <p>${this.profile.batch || 'N/A'}</p>
          </div>
          <div class="profile-field">
            <label>Semester</label>
            <p>${this.profile.semester || 'N/A'}</p>
          </div>
          <div class="profile-field">
            <label>Email</label>
            <p>${this.profile.email || 'N/A'}</p>
          </div>
          <div class="profile-field">
            <label>Phone Number</label>
            <p>${this.profile.phoneNumber || 'N/A'}</p>
          </div>
        </div>

        <div class="profile-actions">
          <button class="action-btn" id="editProfileBtn">Edit Profile</button>
          <button class="action-btn secondary" id="downloadCertificateBtn">Download Certificate</button>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  /**
   * Get incomplete fields
   */
  getIncompleteFields() {
    const requiredFields = [
      'name',
      'rollNumber',
      'branch',
      'batch',
      'semester',
      'email',
      'phoneNumber',
    ];
    return requiredFields.filter(field => !this.profile[field]);
  }

  /**
   * Render incomplete fields warning
   */
  renderIncompleteWarning(fields) {
    return `
      <div class="warning-banner">
        <span class="warning-icon">⚠</span>
        <div class="warning-content">
          <p class="warning-title">Incomplete Profile</p>
          <p class="warning-text">Please complete the following fields: ${fields.join(', ')}</p>
        </div>
      </div>
    `;
  }

  /**
   * Get initials from name
   */
  getInitials(name) {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    const editBtn = document.getElementById('editProfileBtn');
    const downloadBtn = document.getElementById('downloadCertificateBtn');

    if (editBtn) {
      editBtn.addEventListener('click', () => this.handleEditProfile());
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => this.handleDownloadCertificate());
    }
  }

  /**
   * Handle edit profile
   */
  handleEditProfile() {
    alert('Edit profile feature coming soon!');
  }

  /**
   * Handle download certificate
   */
  async handleDownloadCertificate() {
    const btn = document.getElementById('downloadCertificateBtn');
    btn.disabled = true;
    btn.textContent = 'Downloading...';

    try {
      const result = await this.dashboard.downloadCertificate();
      if (result.success) {
        btn.textContent = 'Downloaded!';
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = 'Download Certificate';
        }, 2000);
      } else {
        this.showError(result.error);
        btn.disabled = false;
        btn.textContent = 'Download Certificate';
      }
    } catch (error) {
      this.showError(error.message);
      btn.disabled = false;
      btn.textContent = 'Download Certificate';
    }
  }

  /**
   * Show loading state
   */
  showLoading() {
    this.container.innerHTML = `
      <div class="loading-skeleton">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-text"></div>
        <div class="skeleton-text short"></div>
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
        <div class="error-content">
          <p class="error-title">Error Loading Profile</p>
          <p class="error-text">${message}</p>
          <button class="retry-btn" onclick="location.reload()">Retry</button>
        </div>
      </div>
    `;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProfileSection;
}
