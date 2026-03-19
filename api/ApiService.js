/**
 * API Service Layer - High-level API methods for all dashboard features
 * Handles data transformation, validation, and caching
 */

class StudentApiService {
  constructor(httpClient, cacheManager) {
    this.http = httpClient;
    this.cache = cacheManager;
  }

  async getProfile() {
    const cached = this.cache.get('student:profile');
    if (cached) return cached;

    const data = await this.http.get('/students/profile');
    this.cache.set('student:profile', data, 300); // 5 min cache
    return data;
  }

  async getAttendanceRecords(startDate, endDate, page = 1, limit = 10) {
    const cacheKey = `student:attendance:${startDate}:${endDate}:${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/students/attendance', {
      params: { startDate, endDate, page, limit },
    });
    this.cache.set(cacheKey, data, 600); // 10 min cache
    return data;
  }

  async getAttendanceStatistics() {
    const cached = this.cache.get('student:statistics');
    if (cached) return cached;

    const data = await this.http.get('/students/attendance/statistics');
    this.cache.set('student:statistics', data, 1800); // 30 min cache
    return data;
  }

  async getClassSchedule() {
    const cached = this.cache.get('student:schedule');
    if (cached) return cached;

    const data = await this.http.get('/students/schedule');
    this.cache.set('student:schedule', data, 3600); // 1 hour cache
    return data;
  }

  async getCertificate() {
    return this.http.get('/students/certificate');
  }

  async getNotifications(page = 1, limit = 10) {
    return this.http.get('/students/notifications', {
      params: { page, limit },
    });
  }

  async markNotificationAsRead(notificationId) {
    this.cache.invalidate('student:notifications');
    return this.http.put(`/students/notifications/${notificationId}/read`, {});
  }
}

class TeacherApiService {
  constructor(httpClient, cacheManager) {
    this.http = httpClient;
    this.cache = cacheManager;
  }

  async getAssignedStudents(filters = {}) {
    const cacheKey = `teacher:students:${JSON.stringify(filters)}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/teachers/students', {
      params: filters,
    });
    this.cache.set(cacheKey, data, 600);
    return data;
  }

  async markAttendance(rollNo, subjectId, date, status, remarks = '') {
    this.cache.invalidate('teacher:attendance');
    return this.http.post('/teachers/attendance/mark', {
      rollNo,
      subjectId,
      date,
      status,
      remarks,
    });
  }

  async markBulkAttendance(subjectId, date, records) {
    this.cache.invalidate('teacher:attendance');
    return this.http.post('/teachers/attendance/bulk', {
      subjectId,
      date,
      records,
    });
  }

  async generateQRCode(subjectId, date) {
    return this.http.post('/teachers/qrcode/generate', {
      subjectId,
      date,
    });
  }

  async getAttendanceRecords(filters = {}, page = 1, limit = 10) {
    const cacheKey = `teacher:attendance:${JSON.stringify(filters)}:${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/teachers/attendance', {
      params: { ...filters, page, limit },
    });
    this.cache.set(cacheKey, data, 600);
    return data;
  }

  async exportAttendanceReport(format = 'pdf', filters = {}) {
    return this.http.get('/teachers/attendance/export', {
      params: { format, ...filters },
    });
  }

  async getClassInformation(classId) {
    const cacheKey = `teacher:class:${classId}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get(`/teachers/classes/${classId}`);
    this.cache.set(cacheKey, data, 1800);
    return data;
  }

  async updateClassInformation(classId, data) {
    this.cache.invalidate(`teacher:class:${classId}`);
    return this.http.put(`/teachers/classes/${classId}`, data);
  }

  async getStudentPerformance(filters = {}) {
    const cacheKey = `teacher:performance:${JSON.stringify(filters)}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/teachers/performance', {
      params: filters,
    });
    this.cache.set(cacheKey, data, 1800);
    return data;
  }
}

class AdminApiService {
  constructor(httpClient, cacheManager) {
    this.http = httpClient;
    this.cache = cacheManager;
  }

  async getPendingApprovals(page = 1, limit = 10) {
    const cacheKey = `admin:approvals:${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/admin/approvals/pending', {
      params: { page, limit },
    });
    this.cache.set(cacheKey, data, 300);
    return data;
  }

  async approveUser(userId) {
    this.cache.invalidate('admin:approvals');
    return this.http.post(`/admin/approvals/${userId}/approve`, {});
  }

  async rejectUser(userId, reason) {
    this.cache.invalidate('admin:approvals');
    return this.http.post(`/admin/approvals/${userId}/reject`, { reason });
  }

  async getAllUsers(filters = {}, page = 1, limit = 10) {
    const cacheKey = `admin:users:${JSON.stringify(filters)}:${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/admin/users', {
      params: { ...filters, page, limit },
    });
    this.cache.set(cacheKey, data, 600);
    return data;
  }

  async deactivateUser(userId) {
    this.cache.invalidate('admin:users');
    return this.http.put(`/admin/users/${userId}/deactivate`, {});
  }

  async getSubjects(filters = {}) {
    const cacheKey = `admin:subjects:${JSON.stringify(filters)}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/admin/subjects', {
      params: filters,
    });
    this.cache.set(cacheKey, data, 1800);
    return data;
  }

  async createSubject(data) {
    this.cache.invalidate('admin:subjects');
    return this.http.post('/admin/subjects', data);
  }

  async assignTeacherToSubject(subjectId, teacherId) {
    this.cache.invalidate('admin:subjects');
    return this.http.post(`/admin/subjects/${subjectId}/assign-teacher`, {
      teacherId,
    });
  }

  async deactivateSubject(subjectId) {
    this.cache.invalidate('admin:subjects');
    return this.http.put(`/admin/subjects/${subjectId}/deactivate`, {});
  }

  async getClasses(filters = {}) {
    const cacheKey = `admin:classes:${JSON.stringify(filters)}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get('/admin/classes', {
      params: filters,
    });
    this.cache.set(cacheKey, data, 1800);
    return data;
  }

  async createClass(data) {
    this.cache.invalidate('admin:classes');
    return this.http.post('/admin/classes', data);
  }

  async enrollStudents(classId, studentIds) {
    this.cache.invalidate('admin:classes');
    return this.http.post(`/admin/classes/${classId}/enroll`, {
      studentIds,
    });
  }

  async getStatistics() {
    const cached = this.cache.get('admin:statistics');
    if (cached) return cached;

    const data = await this.http.get('/admin/statistics');
    this.cache.set('admin:statistics', data, 1800);
    return data;
  }

  async generateReport(type, filters = {}, format = 'pdf') {
    return this.http.get('/admin/reports/generate', {
      params: { type, format, ...filters },
    });
  }

  async getAttendancePolicies() {
    const cached = this.cache.get('admin:policies');
    if (cached) return cached;

    const data = await this.http.get('/admin/policies/attendance');
    this.cache.set('admin:policies', data, 3600);
    return data;
  }

  async updateAttendancePolicies(policies) {
    this.cache.invalidate('admin:policies');
    return this.http.put('/admin/policies/attendance', policies);
  }
}

class ParentApiService {
  constructor(httpClient, cacheManager) {
    this.http = httpClient;
    this.cache = cacheManager;
  }

  async getChildren() {
    const cached = this.cache.get('parent:children');
    if (cached) return cached;

    const data = await this.http.get('/parents/children');
    this.cache.set('parent:children', data, 1800);
    return data;
  }

  async getChildAttendance(childId, startDate, endDate) {
    const cacheKey = `parent:attendance:${childId}:${startDate}:${endDate}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get(`/parents/children/${childId}/attendance`, {
      params: { startDate, endDate },
    });
    this.cache.set(cacheKey, data, 600);
    return data;
  }

  async getChildNotifications(childId, page = 1, limit = 10) {
    return this.http.get(`/parents/children/${childId}/notifications`, {
      params: { page, limit },
    });
  }

  async getChildPerformance(childId) {
    const cacheKey = `parent:performance:${childId}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.http.get(`/parents/children/${childId}/performance`);
    this.cache.set(cacheKey, data, 1800);
    return data;
  }
}

// Export services
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    StudentApiService,
    TeacherApiService,
    AdminApiService,
    ParentApiService,
  };
}
