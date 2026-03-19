/**
 * ChildSelectionSection Component
 * Allows parent to select which child to view
 */
class ChildSelectionSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.children = [];
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadChildren();
      if (result.success) {
        this.children = result.data;
        this.renderChildren();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderChildren() {
    if (this.children.length === 0) {
      this.container.innerHTML = '<div class="empty-state">No children linked</div>';
      return;
    }

    const html = `
      <div class="child-selection">
        <h3>Select Child</h3>
        <div class="children-list">
          ${this.children.map(child => this.renderChildCard(child)).join('')}
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderChildCard(child) {
    const isSelected = this.dashboard.selectedChild?.id === child.id;
    const selectedClass = isSelected ? 'selected' : '';
    return `
      <div class="child-card ${selectedClass}" data-id="${child.id}">
        <div class="child-avatar">${this.getInitials(child.name)}</div>
        <div class="child-info">
          <p class="child-name">${child.name}</p>
          <p class="child-roll">Roll: ${child.rollNumber}</p>
          <p class="child-branch">${child.branch}</p>
        </div>
      </div>
    `;
  }

  getInitials(name) {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  attachEventListeners() {
    const cards = this.container.querySelectorAll('.child-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const childId = parseInt(card.dataset.id);
        this.dashboard.switchChild(childId);
        this.render();
      });
    });
  }

  showLoading() {
    this.container.innerHTML = '<div class="loading-skeleton"><div class="skeleton-line"></div></div>';
  }

  showError(message) {
    this.container.innerHTML = `<div class="error-message">✕ ${message}</div>`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChildSelectionSection;
}
