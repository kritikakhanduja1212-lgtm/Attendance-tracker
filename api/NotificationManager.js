/**
 * NotificationManager - Handles real-time notifications via SSE
 * Manages notification display, storage, and user interactions
 */
class NotificationManager {
    constructor() {
        this.eventSource = null;
        this.notifications = [];
        this.unreadCount = 0;
        this.listeners = [];
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000; // 3 seconds
    }

    /**
     * Connect to notification stream
     */
    connect() {
        if (this.isConnected) {
            console.warn('Already connected to notification stream');
            return;
        }

        try {
            this.eventSource = new EventSource('/api/notifications/stream');

            this.eventSource.addEventListener('notification', (event) => {
                try {
                    const notification = JSON.parse(event.data);
                    this.handleNotification(notification);
                } catch (error) {
                    console.error('Failed to parse notification:', error);
                }
            });

            this.eventSource.addEventListener('error', (event) => {
                console.error('SSE connection error:', event);
                this.handleConnectionError();
            });

            this.eventSource.addEventListener('open', () => {
                console.log('Connected to notification stream');
                this.isConnected = true;
                this.reconnectAttempts = 0;
                this.notifyListeners('connected');
            });

            console.log('Connecting to notification stream...');
        } catch (error) {
            console.error('Failed to connect to notification stream:', error);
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
            this.isConnected = false;
            console.log('Disconnected from notification stream');
            this.notifyListeners('disconnected');
        }
    }

    /**
     * Handle incoming notification
     */
    handleNotification(notification) {
        this.notifications.push(notification);
        
        if (notification.status === 'PENDING') {
            this.unreadCount++;
        }

        // Show toast notification
        this.showToastNotification(notification);

        // Notify listeners
        this.notifyListeners('notification', notification);

        // Update badge
        this.updateNotificationBadge();
    }

    /**
     * Show toast notification
     */
    showToastNotification(notification) {
        const toast = document.createElement('div');
        toast.className = `notification-toast notification-${notification.type.toLowerCase()}`;
        toast.innerHTML = `
            <div class="notification-content">
                <h4>${notification.subject}</h4>
                <p>${notification.message}</p>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;

        document.body.appendChild(toast);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    /**
     * Handle connection error
     */
    handleConnectionError() {
        this.isConnected = false;
        this.notifyListeners('error');

        // Attempt to reconnect
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            
            setTimeout(() => {
                this.connect();
            }, this.reconnectDelay);
        } else {
            console.error('Max reconnection attempts reached');
            this.notifyListeners('maxReconnectAttemptsReached');
        }
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId) {
        try {
            const httpClient = new HttpClient();
            await httpClient.put(`/api/notifications/${notificationId}/read`);

            // Update local notification
            const notification = this.notifications.find(n => n.id === notificationId);
            if (notification) {
                notification.status = 'READ';
                this.unreadCount = Math.max(0, this.unreadCount - 1);
                this.updateNotificationBadge();
                this.notifyListeners('notificationRead', notification);
            }
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead() {
        try {
            const httpClient = new HttpClient();
            await httpClient.put('/api/notifications/read-all');

            // Update local notifications
            this.notifications.forEach(n => {
                if (n.status === 'PENDING') {
                    n.status = 'READ';
                }
            });
            this.unreadCount = 0;
            this.updateNotificationBadge();
            this.notifyListeners('allNotificationsRead');
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    }

    /**
     * Delete notification
     */
    async deleteNotification(notificationId) {
        try {
            const httpClient = new HttpClient();
            await httpClient.delete(`/api/notifications/${notificationId}`);

            // Remove from local list
            const index = this.notifications.findIndex(n => n.id === notificationId);
            if (index > -1) {
                const notification = this.notifications[index];
                if (notification.status === 'PENDING') {
                    this.unreadCount = Math.max(0, this.unreadCount - 1);
                }
                this.notifications.splice(index, 1);
                this.updateNotificationBadge();
                this.notifyListeners('notificationDeleted', notification);
            }
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    }

    /**
     * Delete all notifications
     */
    async deleteAllNotifications() {
        try {
            const httpClient = new HttpClient();
            await httpClient.delete('/api/notifications');

            this.notifications = [];
            this.unreadCount = 0;
            this.updateNotificationBadge();
            this.notifyListeners('allNotificationsDeleted');
        } catch (error) {
            console.error('Failed to delete all notifications:', error);
        }
    }

    /**
     * Get unread notification count
     */
    async getUnreadCount() {
        try {
            const httpClient = new HttpClient();
            const response = await httpClient.get('/api/notifications/unread/count');
            this.unreadCount = response.unreadCount;
            this.updateNotificationBadge();
            return this.unreadCount;
        } catch (error) {
            console.error('Failed to get unread count:', error);
            return this.unreadCount;
        }
    }

    /**
     * Load notifications from server
     */
    async loadNotifications() {
        try {
            const httpClient = new HttpClient();
            const response = await httpClient.get('/api/notifications');
            this.notifications = response;
            this.unreadCount = this.notifications.filter(n => n.status === 'PENDING').length;
            this.updateNotificationBadge();
            this.notifyListeners('notificationsLoaded', this.notifications);
            return this.notifications;
        } catch (error) {
            console.error('Failed to load notifications:', error);
            return [];
        }
    }

    /**
     * Update notification badge
     */
    updateNotificationBadge() {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            if (this.unreadCount > 0) {
                badge.textContent = this.unreadCount;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    /**
     * Get notifications by type
     */
    getNotificationsByType(type) {
        return this.notifications.filter(n => n.type === type);
    }

    /**
     * Get unread notifications
     */
    getUnreadNotifications() {
        return this.notifications.filter(n => n.status === 'PENDING');
    }

    /**
     * Get all notifications
     */
    getAllNotifications() {
        return this.notifications;
    }

    /**
     * Add listener for notification events
     */
    addListener(callback) {
        this.listeners.push(callback);
    }

    /**
     * Remove listener
     */
    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }

    /**
     * Notify all listeners
     */
    notifyListeners(event, data = null) {
        this.listeners.forEach(listener => {
            try {
                listener(event, data);
            } catch (error) {
                console.error('Error in notification listener:', error);
            }
        });
    }

    /**
     * Get connection status
     */
    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            status: this.isConnected ? 'CONNECTED' : 'DISCONNECTED',
            unreadCount: this.unreadCount,
            totalNotifications: this.notifications.length
        };
    }

    /**
     * Clear all notifications
     */
    clearAll() {
        this.notifications = [];
        this.unreadCount = 0;
        this.updateNotificationBadge();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationManager;
}
