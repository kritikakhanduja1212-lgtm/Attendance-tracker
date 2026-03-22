/**
 * OfflineManager - Handles offline data storage and synchronization
 * Uses IndexedDB for local storage and automatic sync when online
 */
class OfflineManager {
    constructor() {
        this.db = null;
        this.isOnline = navigator.onLine;
        this.syncQueue = [];
        this.initDB();
        this.setupEventListeners();
    }

    /**
     * Initialize IndexedDB
     */
    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('AttendanceTrackerDB', 1);

            request.onerror = () => {
                console.error('Failed to open IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('IndexedDB initialized successfully');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create object stores
                if (!db.objectStoreNames.contains('attendance')) {
                    db.createObjectStore('attendance', { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains('notifications')) {
                    db.createObjectStore('notifications', { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains('leaveRequests')) {
                    db.createObjectStore('leaveRequests', { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains('userProfile')) {
                    db.createObjectStore('userProfile', { keyPath: 'userId' });
                }
                if (!db.objectStoreNames.contains('classSchedule')) {
                    db.createObjectStore('classSchedule', { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains('syncQueue')) {
                    db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
                }

                console.log('IndexedDB object stores created');
            };
        });
    }

    /**
     * Setup online/offline event listeners
     */
    setupEventListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('Application is online');
            this.syncOfflineData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('Application is offline');
        });
    }

    /**
     * Save data to IndexedDB
     */
    async saveOfflineData(storeName, data) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Get data from IndexedDB
     */
    async getOfflineData(storeName, key) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Get all data from a store
     */
    async getAllOfflineData(storeName) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return [];
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Update data in IndexedDB
     */
    async updateOfflineData(storeName, data) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Delete data from IndexedDB
     */
    async deleteOfflineData(storeName, key) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Clear all data from a store
     */
    async clearStore(storeName) {
        if (!this.db) {
            console.warn('IndexedDB not initialized');
            return null;
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    /**
     * Add item to sync queue
     */
    async addToSyncQueue(action, endpoint, data) {
        const queueItem = {
            action,
            endpoint,
            data,
            timestamp: new Date().toISOString(),
            status: 'PENDING'
        };

        return this.saveOfflineData('syncQueue', queueItem);
    }

    /**
     * Sync offline data when online
     */
    async syncOfflineData() {
        if (!this.isOnline) {
            console.log('Still offline, skipping sync');
            return;
        }

        console.log('Starting offline data sync...');

        try {
            const syncQueue = await this.getAllOfflineData('syncQueue');

            for (const item of syncQueue) {
                if (item.status === 'PENDING') {
                    try {
                        await this.syncItem(item);
                        await this.updateOfflineData('syncQueue', { ...item, status: 'SYNCED' });
                    } catch (error) {
                        console.error('Failed to sync item:', error);
                        await this.updateOfflineData('syncQueue', { ...item, status: 'FAILED' });
                    }
                }
            }

            console.log('Offline data sync completed');
        } catch (error) {
            console.error('Error during offline sync:', error);
        }
    }

    /**
     * Sync individual item
     */
    async syncItem(item) {
        const httpClient = new HttpClient();

        switch (item.action) {
            case 'POST':
                return httpClient.post(item.endpoint, item.data);
            case 'PUT':
                return httpClient.put(item.endpoint, item.data);
            case 'DELETE':
                return httpClient.delete(item.endpoint);
            default:
                throw new Error(`Unknown action: ${item.action}`);
        }
    }

    /**
     * Save attendance record offline
     */
    async saveAttendanceOffline(attendanceData) {
        if (this.isOnline) {
            // If online, save to server
            const httpClient = new HttpClient();
            return httpClient.post('/api/attendance/mark', attendanceData);
        } else {
            // If offline, save to IndexedDB and queue for sync
            await this.saveOfflineData('attendance', attendanceData);
            await this.addToSyncQueue('POST', '/api/attendance/mark', attendanceData);
            return { offline: true, data: attendanceData };
        }
    }

    /**
     * Save notification offline
     */
    async saveNotificationOffline(notificationData) {
        return this.saveOfflineData('notifications', notificationData);
    }

    /**
     * Save leave request offline
     */
    async saveLeaveRequestOffline(leaveData) {
        if (this.isOnline) {
            const httpClient = new HttpClient();
            return httpClient.post('/api/students/leave-request', leaveData);
        } else {
            await this.saveOfflineData('leaveRequests', leaveData);
            await this.addToSyncQueue('POST', '/api/students/leave-request', leaveData);
            return { offline: true, data: leaveData };
        }
    }

    /**
     * Get offline status
     */
    getOfflineStatus() {
        return {
            isOnline: this.isOnline,
            status: this.isOnline ? 'ONLINE' : 'OFFLINE'
        };
    }

    /**
     * Get sync queue status
     */
    async getSyncQueueStatus() {
        const queue = await this.getAllOfflineData('syncQueue');
        const pending = queue.filter(item => item.status === 'PENDING').length;
        const synced = queue.filter(item => item.status === 'SYNCED').length;
        const failed = queue.filter(item => item.status === 'FAILED').length;

        return {
            total: queue.length,
            pending,
            synced,
            failed
        };
    }

    /**
     * Clear sync queue
     */
    async clearSyncQueue() {
        return this.clearStore('syncQueue');
    }

    /**
     * Get storage usage
     */
    async getStorageUsage() {
        if (!navigator.storage || !navigator.storage.estimate) {
            return null;
        }

        const estimate = await navigator.storage.estimate();
        return {
            usage: estimate.usage,
            quota: estimate.quota,
            percentage: (estimate.usage / estimate.quota) * 100
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OfflineManager;
}
