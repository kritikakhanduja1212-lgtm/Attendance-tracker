/**
 * NotificationsSection Component
 * Displays student notifications
 */
class NotificationsSection {
  constructor(dashboard, containerId) {
    this.dashboard = dashboard;
    this.container = document.getElementById(containerId);
    this.notifications = [];
  }

  async render() {
    this.showLoading();
    try {
      const result = await this.dashboard.loadNotifications(1, 10);
      if (result.success) {
        this.notifications = result.data.data || [];
        this.renderNotifications();
      } else {
        this.showError(result.error);
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderNotifications() {
    if (this.notifications.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <p class="empty-icon">🔔</p>
          <p class="empty-text">No notifications</p>
        </div>
      `;
      return;
    }

    const html = `
      <div class="notifications-section">
        <h3>Notifications</h3>
        <div class="notifications-list">
          ${this.notifications.map(n => this.renderNotification(n)).join('')}
        </div>
      </div>
    `;
    this.container.innerHTML = html;
    this.attachEventListeners();
  }

  renderNotification(notification) {
    const icon = this.getNotificationIcon(notification.type);
    const read = notification.read ? 'read' : 'unread';
    return `
      <div class="notification-item ${read}" data-id="${notification.id}">
        <span class="notification-icon">${icon}</span>
        <div class="notification-content">
          <p class="notification-title">${notification.title}</p>
          <p class="notification-message">${notification.message}</p>
          <p class="notification-time">${this.formatTime(notification.createdAt)}</p>
        </div>
        ${!notification.read ? '<button class="mark-read-btn">Mark as read</button>' : ''}
      </div>
    `;
  }

  getNotificationIcon(type) {
    const icons = {
      attendance: '📊',
      alert: '⚠️',
      info: 'ℹ️',
      success: '✓',
      default: '🔔',
    };
    return icons[type] || icons.default;
  }

  formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  }

  attachEventListeners() {
    const markReadBtns = this.container.querySelectorAll('.mark-read-btn');
    markReadBtns.forEach(btn => {
      btn.addEventListener('click', async e => {
        const item = e.target.closest('.notification-item');
        const id = item.dataset.id;
        await this.markAsRead(id, item);
      });
    });
  }

  async markAsRead(notificationId, element) {
    try {
      const result = await this.dashboard.markNotificationAsRead(notificationId);
      if (result.success) {
        element.classList.add('read');
        element.querySelector('.mark-read-btn')?.remove();
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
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
  module.exports = NotificationsSection;
}
