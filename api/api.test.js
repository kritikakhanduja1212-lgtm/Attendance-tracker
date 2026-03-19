/**
 * Unit and Integration Tests for API Client
 * Tests HTTP client, API services, caching, and error handling
 */

// Mock fetch for testing
global.fetch = jest.fn();
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

const HttpClient = require('./HttpClient');
const CacheManager = require('./CacheManager');
const {
  StudentApiService,
  TeacherApiService,
  AdminApiService,
  ParentApiService,
} = require('./ApiService');
const TokenManager = require('../auth/TokenManager');
const AccessControl = require('../auth/AccessControl');
const DataIsolation = require('../auth/DataIsolation');

describe('HttpClient', () => {
  let httpClient;

  beforeEach(() => {
    httpClient = new HttpClient();
    fetch.mockClear();
    localStorage.getItem.mockClear();
    localStorage.setItem.mockClear();
  });

  describe('Token Management', () => {
    test('should set and get token', () => {
      const token = 'test-token-123';
      httpClient.setToken(token);
      expect(httpClient.getToken()).toBe(token);
      expect(localStorage.setItem).toHaveBeenCalledWith('authToken', token);
    });

    test('should clear token', () => {
      httpClient.setToken('test-token');
      httpClient.clearToken();
      expect(httpClient.getToken()).toBeNull();
      expect(localStorage.removeItem).toHaveBeenCalledWith('authToken');
    });

    test('should load token from localStorage', () => {
      localStorage.getItem.mockReturnValue('stored-token');
      const client = new HttpClient();
      expect(client.getToken()).toBe('stored-token');
    });
  });

  describe('Request Headers', () => {
    test('should build headers with token', () => {
      httpClient.setToken('test-token');
      const headers = httpClient.buildHeaders();
      expect(headers['Authorization']).toBe('Bearer test-token');
      expect(headers['Content-Type']).toBe('application/json');
    });

    test('should build headers without token', () => {
      const headers = httpClient.buildHeaders();
      expect(headers['Authorization']).toBeUndefined();
      expect(headers['Content-Type']).toBe('application/json');
    });

    test('should merge custom headers', () => {
      const headers = httpClient.buildHeaders({
        headers: { 'X-Custom': 'value' },
      });
      expect(headers['X-Custom']).toBe('value');
      expect(headers['Content-Type']).toBe('application/json');
    });
  });

  describe('Error Handling', () => {
    test('should handle 400 validation error', () => {
      const error = httpClient.handleError(400, {
        message: 'Invalid input',
      });
      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.status).toBe(400);
    });

    test('should handle 401 unauthorized error', () => {
      httpClient.setToken('test-token');
      const error = httpClient.handleError(401, {
        message: 'Unauthorized',
      });
      expect(error.type).toBe('UNAUTHORIZED');
      expect(httpClient.getToken()).toBeNull();
    });

    test('should handle 403 forbidden error', () => {
      const error = httpClient.handleError(403, {
        message: 'Forbidden',
      });
      expect(error.type).toBe('FORBIDDEN');
    });

    test('should handle 404 not found error', () => {
      const error = httpClient.handleError(404, {
        message: 'Not found',
      });
      expect(error.type).toBe('NOT_FOUND');
    });

    test('should handle 500 server error', () => {
      const error = httpClient.handleError(500, {
        message: 'Server error',
      });
      expect(error.type).toBe('SERVER_ERROR');
    });
  });

  describe('Interceptors', () => {
    test('should execute request interceptors', async () => {
      const interceptor = jest.fn(config => config);
      httpClient.addRequestInterceptor(interceptor);

      const config = { method: 'GET', headers: {} };
      await httpClient.executeRequestInterceptors(config);

      expect(interceptor).toHaveBeenCalledWith(config);
    });

    test('should execute response interceptors', async () => {
      const interceptor = jest.fn(response => response);
      httpClient.addResponseInterceptor(interceptor);

      const response = { status: 200, data: {} };
      await httpClient.executeResponseInterceptors(response);

      expect(interceptor).toHaveBeenCalledWith(response);
    });

    test('should chain multiple interceptors', async () => {
      const interceptor1 = jest.fn(config => ({
        ...config,
        modified: true,
      }));
      const interceptor2 = jest.fn(config => ({
        ...config,
        modified2: true,
      }));

      httpClient.addRequestInterceptor(interceptor1);
      httpClient.addRequestInterceptor(interceptor2);

      const config = { method: 'GET', headers: {} };
      const result = await httpClient.executeRequestInterceptors(config);

      expect(result.modified).toBe(true);
      expect(result.modified2).toBe(true);
    });
  });

  describe('HTTP Methods', () => {
    test('should make GET request', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'test' }),
      });

      const result = await httpClient.get('/test');
      expect(result).toEqual({ data: 'test' });
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/api/test',
        expect.objectContaining({ method: 'GET' })
      );
    });

    test('should make POST request', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: 1 }),
      });

      const result = await httpClient.post('/test', { name: 'test' });
      expect(result).toEqual({ id: 1 });
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/api/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'test' }),
        })
      );
    });

    test('should make PUT request', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ updated: true }),
      });

      const result = await httpClient.put('/test/1', { name: 'updated' });
      expect(result).toEqual({ updated: true });
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/api/test/1',
        expect.objectContaining({ method: 'PUT' })
      );
    });

    test('should make DELETE request', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ deleted: true }),
      });

      const result = await httpClient.delete('/test/1');
      expect(result).toEqual({ deleted: true });
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/api/test/1',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  describe('Retry Logic', () => {
    test('should retry on 500 error', async () => {
      fetch
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ message: 'Server error' }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ data: 'success' }),
        });

      const result = await httpClient.get('/test');
      expect(result).toEqual({ data: 'success' });
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    test('should not retry on 400 error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Bad request' }),
      });

      await expect(httpClient.get('/test')).rejects.toThrow();
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });
});

describe('CacheManager', () => {
  let cache;

  beforeEach(() => {
    cache = new CacheManager();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('should set and get cache entry', () => {
    cache.set('key1', { data: 'value' }, 300);
    expect(cache.get('key1')).toEqual({ data: 'value' });
  });

  test('should return null for expired entry', () => {
    cache.set('key1', { data: 'value' }, 300);
    jest.advanceTimersByTime(301000);
    expect(cache.get('key1')).toBeNull();
  });

  test('should check if key exists', () => {
    cache.set('key1', { data: 'value' }, 300);
    expect(cache.has('key1')).toBe(true);
    expect(cache.has('key2')).toBe(false);
  });

  test('should invalidate cache entry', () => {
    cache.set('key1', { data: 'value' }, 300);
    cache.invalidate('key1');
    expect(cache.get('key1')).toBeNull();
  });

  test('should invalidate by pattern', () => {
    cache.set('student:profile', { data: 'profile' }, 300);
    cache.set('student:attendance', { data: 'attendance' }, 300);
    cache.set('teacher:profile', { data: 'profile' }, 300);

    cache.invalidatePattern('^student:');
    expect(cache.get('student:profile')).toBeNull();
    expect(cache.get('student:attendance')).toBeNull();
    expect(cache.get('teacher:profile')).toEqual({ data: 'profile' });
  });

  test('should clear all cache', () => {
    cache.set('key1', { data: 'value1' }, 300);
    cache.set('key2', { data: 'value2' }, 300);
    cache.clear();
    expect(cache.get('key1')).toBeNull();
    expect(cache.get('key2')).toBeNull();
  });

  test('should get cache statistics', () => {
    cache.set('key1', { data: 'value' }, 300);
    const stats = cache.getStats();
    expect(stats.size).toBe(1);
    expect(stats.entries).toHaveLength(1);
  });
});

describe('TokenManager', () => {
  let tokenManager;

  beforeEach(() => {
    tokenManager = new TokenManager();
    localStorage.getItem.mockClear();
    localStorage.setItem.mockClear();
    localStorage.removeItem.mockClear();
  });

  test('should set token and user', () => {
    const user = { id: 1, role: 'STUDENT', name: 'John' };
    tokenManager.setToken('test-token', user, 3600);

    expect(tokenManager.getToken()).toBe('test-token');
    expect(tokenManager.getUser()).toEqual(user);
    expect(tokenManager.getRole()).toBe('STUDENT');
  });

  test('should check if token is valid', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);
    expect(tokenManager.isTokenValid()).toBe(true);
  });

  test('should check if token is expiring soon', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 60); // 1 minute
    expect(tokenManager.isTokenExpiringSoon()).toBe(true);
  });

  test('should get time until expiry', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);
    const timeLeft = tokenManager.getTimeUntilExpiry();
    expect(timeLeft).toBeGreaterThan(0);
    expect(timeLeft).toBeLessThanOrEqual(3600);
  });

  test('should check if user is authenticated', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);
    expect(tokenManager.isAuthenticated()).toBe(true);
  });

  test('should clear token', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);
    tokenManager.clear();

    expect(tokenManager.getToken()).toBeNull();
    expect(tokenManager.getUser()).toBeNull();
    expect(tokenManager.isAuthenticated()).toBe(false);
  });

  test('should decode JWT token', () => {
    const payload = { sub: '1', role: 'STUDENT', iat: 1234567890 };
    const token = `header.${btoa(JSON.stringify(payload))}.signature`;
    const decoded = tokenManager.decodeToken(token);

    expect(decoded).toEqual(payload);
  });

  test('should check user role', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(tokenManager.hasRole('STUDENT')).toBe(true);
    expect(tokenManager.hasRole('TEACHER')).toBe(false);
  });

  test('should check any role', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(tokenManager.hasAnyRole(['STUDENT', 'TEACHER'])).toBe(true);
    expect(tokenManager.hasAnyRole(['TEACHER', 'ADMIN'])).toBe(false);
  });
});

describe('AccessControl', () => {
  let accessControl;
  let tokenManager;

  beforeEach(() => {
    tokenManager = new TokenManager();
    accessControl = new AccessControl(tokenManager);
  });

  test('should check student permissions', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(accessControl.hasPermission('view_own_profile')).toBe(true);
    expect(accessControl.hasPermission('mark_attendance')).toBe(false);
  });

  test('should check teacher permissions', () => {
    const user = { id: 1, role: 'TEACHER' };
    tokenManager.setToken('test-token', user, 3600);

    expect(accessControl.hasPermission('mark_attendance')).toBe(true);
    expect(accessControl.hasPermission('view_own_profile')).toBe(false);
  });

  test('should check admin permissions', () => {
    const user = { id: 1, role: 'ADMIN' };
    tokenManager.setToken('test-token', user, 3600);

    expect(accessControl.hasPermission('approve_user')).toBe(true);
    expect(accessControl.hasPermission('manage_subjects')).toBe(true);
  });

  test('should enforce permission', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(() => {
      accessControl.enforcePermission('mark_attendance');
    }).toThrow('Permission denied');
  });

  test('should get all permissions for role', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    const permissions = accessControl.getPermissions();
    expect(permissions).toContain('view_own_profile');
    expect(permissions).toContain('view_own_attendance');
  });

  test('should check resource access', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(accessControl.canAccessResource('student_dashboard')).toBe(true);
    expect(accessControl.canAccessResource('teacher_dashboard')).toBe(false);
  });
});

describe('DataIsolation', () => {
  let dataIsolation;
  let tokenManager;
  let accessControl;

  beforeEach(() => {
    tokenManager = new TokenManager();
    accessControl = new AccessControl(tokenManager);
    dataIsolation = new DataIsolation(tokenManager, accessControl);
  });

  test('should validate student data access for own data', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(() => {
      dataIsolation.validateStudentDataAccess(1);
    }).not.toThrow();
  });

  test('should prevent student data access for other students', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    expect(() => {
      dataIsolation.validateStudentDataAccess(2);
    }).toThrow('Unauthorized access to student data');
  });

  test('should allow admin access to any student data', () => {
    const user = { id: 1, role: 'ADMIN' };
    tokenManager.setToken('test-token', user, 3600);

    expect(() => {
      dataIsolation.validateStudentDataAccess(999);
    }).not.toThrow();
  });

  test('should filter student data by role', () => {
    const user = { id: 1, role: 'STUDENT' };
    tokenManager.setToken('test-token', user, 3600);

    const students = [
      { id: 1, name: 'John' },
      { id: 2, name: 'Jane' },
    ];

    const filtered = dataIsolation.filterDataByRole(students, 'students');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });

  test('should not filter data for admin', () => {
    const user = { id: 1, role: 'ADMIN' };
    tokenManager.setToken('test-token', user, 3600);

    const students = [
      { id: 1, name: 'John' },
      { id: 2, name: 'Jane' },
    ];

    const filtered = dataIsolation.filterDataByRole(students, 'students');
    expect(filtered).toHaveLength(2);
  });
});

describe('API Services Integration', () => {
  let httpClient;
  let cacheManager;
  let studentService;

  beforeEach(() => {
    httpClient = new HttpClient();
    cacheManager = new CacheManager();
    studentService = new StudentApiService(httpClient, cacheManager);
    fetch.mockClear();
  });

  test('should cache student profile', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'John' }),
    });

    const profile1 = await studentService.getProfile();
    const profile2 = await studentService.getProfile();

    expect(profile1).toEqual({ id: 1, name: 'John' });
    expect(profile2).toEqual({ id: 1, name: 'John' });
    expect(fetch).toHaveBeenCalledTimes(1); // Only called once due to cache
  });

  test('should invalidate cache on update', async () => {
    cacheManager.set('student:profile', { id: 1, name: 'John' }, 300);

    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    });

    await studentService.markNotificationAsRead(1);

    expect(cacheManager.get('student:notifications')).toBeNull();
  });
});
