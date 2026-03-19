/**
 * OfflineManager - Handles offline support with IndexedDB
 * Queues requests when offline and syncs when online
 */
class OfflineManager {
  constructor() {
    this.db = null;
    this.isOnline = navigator.onLine;
    this.requestQueue = [];
    this.initializeDB();
    this.setupEventListeners();
  }

  /**
   * Initialize IndexedDB
   */
  async initializeDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('AttendanceTrackerDB', 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = event => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('requests')) {
          db.createObjectStore('requests', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'key' });
        }
      };
    });
  }

  /**
   * Setup online/offline event listeners
   */
  setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  /**
   * Queue request for offline storage
   */
  async queueRequest(method, endpoint, data = null) {
    if (!this.db) {
      await this.initializeDB();
    }

    const request = {
      method,
      endpoint,
      data,
      timestamp: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['requests'], 'readwrite');
      const store = transaction.objectStore('requests');
      const addRequest = store.add(request);

      addRequest.onsuccess = () => resolve(addRequest.result);
      addRequest.onerror = () => reject(addRequest.error);
    });
  }

  /**
   * Get queued requests
   */
  async getQueuedRequests() {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['requests'], 'readonly');
      const store = transaction.objectStore('requests');
      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = () => resolve(getAllRequest.result);
      getAllRequest.onerror = () => reject(getAllRequest.error);
    });
  }

  /**
   * Remove queued request
   */
  async removeQueuedRequest(id) {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['requests'], 'readwrite');
      const store = transaction.objectStore('requests');
      const deleteRequest = store.delete(id);

      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject(deleteRequest.error);
    });
  }

  /**
   * Sync queued requests when online
   */
  async syncQueue() {
    const requests = await this.getQueuedRequests();

    for (const request of requests) {
      try {
        // Make the actual API call
        const response = await fetch(request.endpoint, {
          method: request.method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          },
          body: request.data ? JSON.stringify(request.data) : null,
        });

        if (response.ok) {
          await this.removeQueuedRequest(request.id);
        }
      } catch (error) {
        console.error('Error syncing request:', error);
      }
    }
  }

  /**
   * Cache data for offline access
   */
  async cacheData(key, data) {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      const putRequest = store.put({ key, data, timestamp: Date.now() });

      putRequest.onsuccess = () => resolve();
      putRequest.onerror = () => reject(putRequest.error);
    });
  }

  /**
   * Get cached data
   */
  async getCachedData(key) {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['cache'], 'readonly');
      const store = transaction.objectStore('cache');
      const getRequest = store.get(key);

      getRequest.onsuccess = () => {
        const result = getRequest.result;
        resolve(result ? result.data : null);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  /**
   * Clear cache
   */
  async clearCache() {
    if (!this.db) {
      await this.initializeDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });
  }

  /**
   * Get offline status
   */
  getStatus() {
    return {
      isOnline: this.isOnline,
      queueSize: this.requestQueue.length,
      dbReady: !!this.db,
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = OfflineManager;
}
