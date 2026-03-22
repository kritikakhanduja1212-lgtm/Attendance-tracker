/**
 * Central API Client - Handles all backend communication
 * Features: JWT token management, error handling, request/response interceptors
 */
class ApiClient {
    constructor(baseURL = 'http://localhost:8080/api') {
        this.baseURL = baseURL;
        this.token = localStorage.getItem('authToken');
        this.refreshToken = localStorage.getItem('refreshToken');
    }

    /**
     * Set authentication token
     */
    setToken(token, refreshToken = null) {
        this.token = token;
        localStorage.setItem('authToken', token);
        if (refreshToken) {
            this.refreshToken = refreshToken;
            localStorage.setItem('refreshToken', refreshToken);
        }
    }

    /**
     * Clear authentication
     */
    clearToken() {
        this.token = null;
        this.refreshToken = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
    }

    /**
     * Get authorization header
     */
    getAuthHeader() {
        if (!this.token) return {};
        return {
            'Authorization': `Bearer ${this.token}`
        };
    }

    /**
     * Make HTTP request with error handling
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        console.log(`[ApiClient] ${options.method || 'GET'} ${url}`);
        
        const headers = {
            'Content-Type': 'application/json',
            ...this.getAuthHeader(),
            ...options.headers
        };

        const config = {
            method: options.method || 'GET',
            headers,
            ...options
        };

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
            console.log(`[ApiClient] Request body:`, options.body);
        }

        try {
            console.log(`[ApiClient] Sending request...`);
            const response = await fetch(url, config);
            console.log(`[ApiClient] Response status: ${response.status}`);

            // Handle 401 - Unauthorized
            if (response.status === 401) {
                console.error('[ApiClient] 401 Unauthorized - clearing token');
                this.clearToken();
                window.location.href = '/home.html';
                throw new Error('Session expired. Please login again.');
            }

            // Handle 403 - Forbidden
            if (response.status === 403) {
                console.error('[ApiClient] 403 Forbidden');
                throw new Error('You do not have permission to perform this action.');
            }

            // Handle 404 - Not Found
            if (response.status === 404) {
                console.error('[ApiClient] 404 Not Found');
                throw new Error('Resource not found.');
            }

            // Handle 500+ - Server Error
            if (response.status >= 500) {
                console.error('[ApiClient] Server error');
                throw new Error('Server error. Please try again later.');
            }

            const data = await response.json();
            console.log(`[ApiClient] Response data:`, data);

            // Handle API error responses
            if (!response.ok) {
                throw new Error(data.message || `HTTP Error: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`[ApiClient] Error [${endpoint}]:`, error);
            throw error;
        }
    }

    /**
     * GET request
     */
    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    }

    /**
     * POST request
     */
    post(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'POST', body });
    }

    /**
     * PUT request
     */
    put(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PUT', body });
    }

    /**
     * DELETE request
     */
    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return !!this.token;
    }

    /**
     * Get stored token
     */
    getToken() {
        return this.token;
    }
}

// Export singleton instance
const apiClient = new ApiClient();
