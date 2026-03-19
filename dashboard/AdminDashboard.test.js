/**
 * Tests for AdminDashboard and related components
 */

const AdminDashboard = require('./AdminDashboard');
const PendingApprovalsSection = require('./PendingApprovalsSection');
const UserManagementSection = require('./UserManagementSection');
const SubjectManagementSection = require('./SubjectManagementSection');
const SystemStatisticsSection = require('./SystemStatisticsSection');
const AttendancePoliciesSection = require('./AttendancePoliciesSection');

const mockHttpClient = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
};

const mockCacheManager = {
  get: jest.fn(),
  set: jest.fn(),
  invalidate: jest.fn(),
  invalidatePattern: jest.fn(),
};

const mockTokenManager = {
  getUser: jest.fn(),
  getToken: jest.fn(),
  isAuthenticated: jest.fn(),
  getTokenInfo: jest.fn(),
};

const mockAccessControl = {
  enforceRole: jest.fn(),
  hasPermission: jest.fn(),
  getPermissions: jest.fn(),
};

const mockDataIsolation = {
  validateStudentDataAccess: jest.fn(),
};

describe('AdminDashboard', () => {
  let dashboard;

  beforeEach(() => {
    dashboard = new AdminDashboard(
      mockHttpClient,
      mockCacheManager,
      mockTokenManager,
      mockAccessControl,
      mockDataIsolation
    );

    mockTokenManager.getUser.mockReturnValue({
      id: 1,
      role: 'ADMIN',
      name: 'Admin User',
    });
  });

  describe('Initialization', () => {
    test('should initialize dashboard successfully', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {});
      mockHttpClient.get.mockResolvedValue({ data: [] });

      const result = await dashboard.initialize();
      expect(result.success).toBe(true);
    });

    test('should enforce admin role', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {
        throw new Error('Not an admin');
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(false);
    });
  });

  describe('Pending Approvals', () => {
    test('should load pending approvals', async () => {
      const approvals = {
        data: [
          { id: 1, username: 'john', email: 'john@example.com', role: 'STUDENT' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(approvals);

      const result = await dashboard.loadPendingApprovals();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(approvals);
    });

    test('should approve user', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const result = await dashboard.approveUser(1);
      expect(result.success).toBe(true);
    });

    test('should reject user with reason', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const result = await dashboard.rejectUser(1, 'Invalid documents');
      expect(result.success).toBe(true);
    });

    test('should reject user without reason', async () => {
      const result = await dashboard.rejectUser(1, '');
      expect(result.success).toBe(false);
      expect(result.error).toContain('reason');
    });
  });

  describe('User Management', () => {
    test('should load all users', async () => {
      const users = {
        data: [
          { id: 1, username: 'john', role: 'STUDENT' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(users);

      const result = await dashboard.loadAllUsers();
      expect(result.success).toBe(true);
    });

    test('should deactivate user', async () => {
      mockHttpClient.put.mockResolvedValue({ success: true });

      const result = await dashboard.deactivateUser(1);
      expect(result.success).toBe(true);
    });
  });

  describe('Subject Management', () => {
    test('should load subjects', async () => {
      const subjects = {
        data: [
          { id: 1, code: 'CS101', name: 'Programming' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(subjects);

      const result = await dashboard.loadSubjects();
      expect(result.success).toBe(true);
    });

    test('should create subject', async () => {
      mockHttpClient.post.mockResolvedValue({ id: 1 });

      const data = { code: 'CS101', name: 'Programming', branch: 'CSE' };
      const result = await dashboard.createSubject(data);
      expect(result.success).toBe(true);
    });

    test('should reject invalid subject data', async () => {
      const result = await dashboard.createSubject({ code: 'CS101' });
      expect(result.success).toBe(false);
    });

    test('should assign teacher to subject', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const result = await dashboard.assignTeacherToSubject(1, 1);
      expect(result.success).toBe(true);
    });
  });

  describe('Class Management', () => {
    test('should load classes', async () => {
      const classes = {
        data: [
          { id: 1, name: 'Class A', branch: 'CSE' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(classes);

      const result = await dashboard.loadClasses();
      expect(result.success).toBe(true);
    });

    test('should create class', async () => {
      mockHttpClient.post.mockResolvedValue({ id: 1 });

      const data = { name: 'Class A', branch: 'CSE' };
      const result = await dashboard.createClass(data);
      expect(result.success).toBe(true);
    });

    test('should enroll students', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const result = await dashboard.enrollStudents(1, [1, 2, 3]);
      expect(result.success).toBe(true);
    });

    test('should reject empty student list', async () => {
      const result = await dashboard.enrollStudents(1, []);
      expect(result.success).toBe(false);
    });
  });

  describe('Statistics', () => {
    test('should load statistics', async () => {
      const stats = {
        totalUsers: 100,
        totalStudents: 80,
        totalTeachers: 15,
        totalAdmins: 5,
      };
      mockHttpClient.get.mockResolvedValue(stats);

      const result = await dashboard.loadStatistics();
      expect(result.success).toBe(true);
    });

    test('should format statistics', () => {
      const stats = {
        totalUsers: 100,
        totalStudents: 80,
        averageAttendance: 85,
        pendingApprovals: 5,
      };

      const formatted = dashboard.formatStatistics(stats);
      expect(formatted.totalUsers).toBe(100);
      expect(formatted.averageAttendance).toBe(85);
    });
  });

  describe('Reports', () => {
    test('should generate report', async () => {
      mockHttpClient.get.mockResolvedValue('report data');

      const result = await dashboard.generateReport('attendance', {}, 'csv');
      expect(result.success).toBe(true);
    });

    test('should reject invalid format', async () => {
      const result = await dashboard.generateReport('attendance', {}, 'invalid');
      expect(result.success).toBe(false);
    });
  });

  describe('Attendance Policies', () => {
    test('should load policies', async () => {
      const policies = {
        minimumPercentage: 75,
        lateThreshold: 15,
      };
      mockHttpClient.get.mockResolvedValue(policies);

      const result = await dashboard.loadAttendancePolicies();
      expect(result.success).toBe(true);
    });

    test('should update policies', async () => {
      mockHttpClient.put.mockResolvedValue({ success: true });

      const policies = { minimumPercentage: 80, lateThreshold: 10 };
      const result = await dashboard.updateAttendancePolicies(policies);
      expect(result.success).toBe(true);
    });

    test('should reject invalid percentage', async () => {
      const policies = { minimumPercentage: 150 };
      const result = await dashboard.updateAttendancePolicies(policies);
      expect(result.success).toBe(false);
    });
  });

  describe('Auto-refresh', () => {
    test('should start auto-refresh', () => {
      jest.useFakeTimers();
      dashboard.startAutoRefresh(1000);
      expect(dashboard.refreshInterval).toBeDefined();
      jest.useRealTimers();
    });

    test('should stop auto-refresh', () => {
      jest.useFakeTimers();
      dashboard.startAutoRefresh(1000);
      dashboard.stopAutoRefresh();
      expect(dashboard.refreshInterval).toBeNull();
      jest.useRealTimers();
    });
  });

  describe('Cleanup', () => {
    test('should cleanup on destroy', () => {
      dashboard.destroy();
      expect(mockCacheManager.invalidatePattern).toHaveBeenCalledWith('^admin:');
    });
  });
});

describe('PendingApprovalsSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="approvals-container"></div>';
    mockDashboard = {
      loadPendingApprovals: jest.fn(),
      approveUser: jest.fn(),
      rejectUser: jest.fn(),
    };
    section = new PendingApprovalsSection(mockDashboard, 'approvals-container');
  });

  test('should render pending approvals', async () => {
    mockDashboard.loadPendingApprovals.mockResolvedValue({
      success: true,
      data: {
        data: [
          { id: 1, username: 'john', email: 'john@example.com', role: 'STUDENT' },
        ],
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('john');
  });
});

describe('UserManagementSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="users-container"></div>';
    mockDashboard = {
      loadAllUsers: jest.fn(),
    };
    section = new UserManagementSection(mockDashboard, 'users-container');
  });

  test('should render users', async () => {
    mockDashboard.loadAllUsers.mockResolvedValue({
      success: true,
      data: {
        data: [
          { username: 'john', role: 'STUDENT', status: 'APPROVED' },
        ],
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('john');
  });

  test('should calculate stats', () => {
    section.users = [
      { role: 'STUDENT' },
      { role: 'STUDENT' },
      { role: 'TEACHER' },
      { role: 'ADMIN' },
    ];

    const stats = section.calculateStats();
    expect(stats.total).toBe(4);
    expect(stats.students).toBe(2);
    expect(stats.teachers).toBe(1);
    expect(stats.admins).toBe(1);
  });
});

describe('SystemStatisticsSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="stats-container"></div>';
    mockDashboard = {
      loadStatistics: jest.fn(),
      formatStatistics: jest.fn(),
    };
    section = new SystemStatisticsSection(mockDashboard, 'stats-container');
  });

  test('should render statistics', async () => {
    mockDashboard.loadStatistics.mockResolvedValue({
      success: true,
      data: { totalUsers: 100 },
    });
    mockDashboard.formatStatistics.mockReturnValue({
      totalUsers: 100,
      totalStudents: 80,
      systemHealth: 'HEALTHY',
    });

    await section.render();
    expect(section.container.innerHTML).toContain('100');
  });
});

describe('AttendancePoliciesSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="policies-container"></div>';
    mockDashboard = {
      loadAttendancePolicies: jest.fn(),
      updateAttendancePolicies: jest.fn(),
    };
    section = new AttendancePoliciesSection(mockDashboard, 'policies-container');
  });

  test('should render policies', async () => {
    mockDashboard.loadAttendancePolicies.mockResolvedValue({
      success: true,
      data: { minimumPercentage: 75, lateThreshold: 15 },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('75');
  });
});
