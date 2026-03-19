/**
 * NotificationManager - Handles real-time notifications
 * Supports WebSocket and Server-Sent Events (SSE)
 */
class NotificationManager {
  constructor(baseURL = 'http://localhost:8080/api') {
    this.baseURL = baseURL;
    this.eventSource = null;
    this.listeners = [];
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
  }

  /**
   * Connect to notification stream using SSE
   */
  connect(token) {
    if (this.isConnected) {
      return;
    }

    try {
      const url = `${this.baseURL}/notifications/stream?token=${token}`;
      this.eventSource = new EventSource(url);

      this.eventSource.addEventListener('notification', e => {
        const notification = JSON.parse(e.data);
        this.notifyListeners(notification);
      });

      this.eventSource.addEventListener('error', () => {
        this.handleConnectionError();
      });

      this.isConnected = true;
      this.reconnectAttempts = 0;
    } catch (error) {
      console.error('Error connecting to notification stream:', error);
      this.handleConnectionError();
    }
  }

  /**
   * Disconnect from notification stream
   */
  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.isConnected = false;
  }

  /**
   * Handle connection error with reconnect logic
   */
  handleConnectionError() {
    this.isConnected = false;

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
          this.connect(token);
        }
      }, delay);
    }
  }

  /**
   * Add notification listener
   */
  addListener(callback) {
    this.listeners.push(callback);
  }

  /**
   * Remove notification listener
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  /**
   * Notify all listeners
   */
  notifyListeners(notification) {
    this.listeners.forEach(listener => {
      try {
        listener(notification);
      } catch (error) {
        console.error('Error in notification listener:', error);
      }
    });
  }

  /**
   * Show toast notification
   */
  showToast(notification) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${notification.type || 'info'}`;
    toast.innerHTML = `
      <div class="toast-content">
        <p class="toast-title">${notification.title}</p>
        <p class="toast-message">${notification.message}</p>
      </div>
      <button class="toast-close">×</button>
    `;

    document.body.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.remove();
    });

    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  /**
   * Show badge notification
   */
  showBadge(count) {
    let badge = document.getElementById('notificationBadge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'notificationBadge';
      badge.className = 'notification-badge';
      document.body.appendChild(badge);
    }

    if (count > 0) {
      badge.textContent = count;
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      listenerCount: this.listeners.length,
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = NotificationManager;
}
