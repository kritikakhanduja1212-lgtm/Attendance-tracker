/**
 * HTTP Client for API communication with JWT token management
 * Handles request/response interceptors, error handling, and retry logic
 */
class HttpClient {
  constructor(baseURL = 'http://localhost:8080/api') {
    this.baseURL = baseURL;
    this.token = null;
    this.requestInterceptors = [];
    this.responseInterceptors = [];
    this.maxRetries = 3;
    this.retryDelay = 1000; // ms
  }

  /**
   * Set JWT token for authenticated requests
   */
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('authToken', token);
    }
  }

  /**
   * Get current JWT token
   */
  getToken() {
    if (!this.token) {
      this.token = localStorage.getItem('authToken');
    }
    return this.token;
  }

  /**
   * Clear JWT token
   */
  clearToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(callback) {
    this.requestInterceptors.push(callback);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(callback) {
    this.responseInterceptors.push(callback);
  }

  /**
   * Build request headers with JWT token
   */
  buildHeaders(options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Execute request interceptors
   */
  async executeRequestInterceptors(config) {
    let finalConfig = config;
    for (const interceptor of this.requestInterceptors) {
      finalConfig = await interceptor(finalConfig);
    }
    return finalConfig;
  }

  /**
   * Execute response interceptors
   */
  async executeResponseInterceptors(response) {
    let finalResponse = response;
    for (const interceptor of this.responseInterceptors) {
      finalResponse = await interceptor(finalResponse);
    }
    return finalResponse;
  }

  /**
   * Handle HTTP errors
   */
  handleError(status, data) {
    const error = new Error(data?.message || 'API Error');
    error.status = status;
    error.data = data;

    switch (status) {
      case 400:
        error.type = 'VALIDATION_ERROR';
        break;
      case 401:
        error.type = 'UNAUTHORIZED';
        this.clearToken();
        break;
      case 403:
        error.type = 'FORBIDDEN';
        break;
      case 404:
        error.type = 'NOT_FOUND';
        break;
      case 500:
        error.type = 'SERVER_ERROR';
        break;
      default:
        error.type = 'UNKNOWN_ERROR';
    }

    return error;
  }

  /**
   * Retry request with exponential backoff
   */
  async retryRequest(config, attempt = 1) {
    try {
      return await this.makeRequest(config);
    } catch (error) {
      if (attempt < this.maxRetries && error.status >= 500) {
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.retryRequest(config, attempt + 1);
      }
      throw error;
    }
  }

  /**
   * Make HTTP request
   */
  async makeRequest(config) {
    const url = `${this.baseURL}${config.endpoint}`;
    const headers = this.buildHeaders(config.options);

    const requestConfig = {
      method: config.method,
      headers,
      ...config.options,
    };

    if (config.data) {
      requestConfig.body = JSON.stringify(config.data);
    }

    // Execute request interceptors
    const finalConfig = await this.executeRequestInterceptors(requestConfig);

    const response = await fetch(url, finalConfig);
    let data = null;

    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    if (!response.ok) {
      throw this.handleError(response.status, data);
    }

    // Execute response interceptors
    const finalResponse = await this.executeResponseInterceptors({
      status: response.status,
      data,
      headers: response.headers,
    });

    return finalResponse.data;
  }

  /**
   * GET request
   */
  async get(endpoint, options = {}) {
    return this.retryRequest({
      method: 'GET',
      endpoint,
      options,
    });
  }

  /**
   * POST request
   */
  async post(endpoint, data, options = {}) {
    return this.retryRequest({
      method: 'POST',
      endpoint,
      data,
      options,
    });
  }

  /**
   * PUT request
   */
  async put(endpoint, data, options = {}) {
    return this.retryRequest({
      method: 'PUT',
      endpoint,
      data,
      options,
    });
  }

  /**
   * DELETE request
   */
  async delete(endpoint, options = {}) {
    return this.retryRequest({
      method: 'DELETE',
      endpoint,
      options,
    });
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HttpClient;
}
