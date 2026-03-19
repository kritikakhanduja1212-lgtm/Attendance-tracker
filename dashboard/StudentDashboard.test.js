/**
 * Tests for StudentDashboard and related components
 */

const StudentDashboard = require('./StudentDashboard');
const ProfileSection = require('./ProfileSection');
const AttendanceRecordsSection = require('./AttendanceRecordsSection');
const AttendanceStatisticsSection = require('./AttendanceStatisticsSection');
const ClassScheduleSection = require('./ClassScheduleSection');
const NotificationsSection = require('./NotificationsSection');

// Mock dependencies
const mockHttpClient = {
  get: jest.fn(),
  post: jest.fn(),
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
  validateAttendanceAccess: jest.fn(),
};

describe('StudentDashboard', () => {
  let dashboard;

  beforeEach(() => {
    dashboard = new StudentDashboard(
      mockHttpClient,
      mockCacheManager,
      mockTokenManager,
      mockAccessControl,
      mockDataIsolation
    );

    mockTokenManager.getUser.mockReturnValue({
      id: 1,
      role: 'STUDENT',
      name: 'John Doe',
    });
  });

  describe('Initialization', () => {
    test('should initialize dashboard successfully', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {});
      mockHttpClient.get.mockResolvedValue({
        data: { id: 1, name: 'John' },
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(true);
    });

    test('should enforce student role', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {
        throw new Error('Not a student');
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(false);
      expect(mockAccessControl.enforceRole).toHaveBeenCalledWith('STUDENT');
    });
  });

  describe('Profile Loading', () => {
    test('should load student profile', async () => {
      const profile = { id: 1, name: 'John', email: 'john@example.com' };
      mockHttpClient.get.mockResolvedValue(profile);

      const result = await dashboard.loadProfile();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(profile);
    });

    test('should validate data isolation for profile', async () => {
      const profile = { id: 1, name: 'John' };
      mockHttpClient.get.mockResolvedValue(profile);

      await dashboard.loadProfile();
      expect(mockDataIsolation.validateStudentDataAccess).toHaveBeenCalledWith(1);
    });

    test('should handle profile loading error', async () => {
      mockHttpClient.get.mockRejectedValue(new Error('API Error'));

      const result = await dashboard.loadProfile();
      expect(result.success).toBe(false);
      expect(result.error).toBe('API Error');
    });
  });

  describe('Attendance Records', () => {
    test('should load attendance records', async () => {
      const records = {
        data: [
          { id: 1, date: '2024-01-01', subject: 'Math', status: 'PRESENT' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(records);

      const result = await dashboard.loadAttendanceRecords();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(records);
    });

    test('should filter attendance by date range', async () => {
      const records = { data: [] };
      mockHttpClient.get.mockResolvedValue(records);

      await dashboard.filterAttendanceByDateRange('2024-01-01', '2024-01-31');
      expect(mockHttpClient.get).toHaveBeenCalled();
    });

    test('should filter attendance by subject', () => {
      const records = [
        { subject: 'Mathematics', status: 'PRESENT' },
        { subject: 'Physics', status: 'ABSENT' },
        { subject: 'Math Lab', status: 'PRESENT' },
      ];

      const filtered = dashboard.filterAttendanceBySubject(records, 'Math');
      expect(filtered).toHaveLength(2);
      expect(filtered[0].subject).toBe('Mathematics');
    });

    test('should export attendance as CSV', () => {
      const records = [
        { date: '2024-01-01', subject: 'Math', status: 'PRESENT', remarks: '' },
      ];

      const createElementSpy = jest.spyOn(document, 'createElement');
      dashboard.exportAttendanceAsCSV(records);

      expect(createElementSpy).toHaveBeenCalledWith('a');
      createElementSpy.mockRestore();
    });
  });

  describe('Statistics', () => {
    test('should load attendance statistics', async () => {
      const stats = {
        overallPercentage: 85,
        totalClasses: 100,
        presentCount: 85,
      };
      mockHttpClient.get.mockResolvedValue(stats);

      const result = await dashboard.loadAttendanceStatistics();
      expect(result.success).toBe(true);
    });

    test('should format statistics correctly', () => {
      const stats = {
        overallPercentage: 85,
        totalClasses: 100,
        presentCount: 85,
        absentCount: 10,
        lateCount: 5,
        subjectWiseBreakdown: [],
        monthlyTrend: [],
      };

      const formatted = dashboard.formatStatistics(stats);
      expect(formatted.overallPercentage).toBe(85);
      expect(formatted.totalClasses).toBe(100);
    });

    test('should get correct status badge for good attendance', () => {
      const badge = dashboard.getAttendanceStatusBadge(85);
      expect(badge.class).toBe('status-good');
      expect(badge.text).toContain('Good');
    });

    test('should get correct status badge for warning attendance', () => {
      const badge = dashboard.getAttendanceStatusBadge(70);
      expect(badge.class).toBe('status-warning');
      expect(badge.text).toContain('below 75%');
    });

    test('should get correct status badge for critical attendance', () => {
      const badge = dashboard.getAttendanceStatusBadge(50);
      expect(badge.class).toBe('status-danger');
      expect(badge.text).toContain('Critical');
    });
  });

  describe('Schedule', () => {
    test('should load class schedule', async () => {
      const schedule = [
        {
          dayOfWeek: 'Monday',
          subject: 'Math',
          teacher: 'Dr. Smith',
          room: '101',
          time: '09:00-10:00',
        },
      ];
      mockHttpClient.get.mockResolvedValue(schedule);

      const result = await dashboard.loadClassSchedule();
      expect(result.success).toBe(true);
    });

    test('should format schedule by day', () => {
      const schedule = [
        {
          dayOfWeek: 'Monday',
          subject: 'Math',
          teacher: 'Dr. Smith',
          room: '101',
          time: '09:00-10:00',
          date: new Date().toISOString(),
        },
      ];

      const formatted = dashboard.formatSchedule(schedule);
      expect(formatted.Monday).toBeDefined();
      expect(formatted.Monday[0].subject).toBe('Math');
    });

    test('should detect if class is today', () => {
      const today = new Date().toISOString();
      const isToday = dashboard.isToday(today);
      expect(isToday).toBe(true);
    });

    test('should detect if class is in progress', () => {
      const now = new Date();
      const hour = String(now.getHours()).padStart(2, '0');
      const minute = String(now.getMinutes()).padStart(2, '0');
      const timeString = `${hour}:${minute}-${hour}:59`;

      const isInProgress = dashboard.isInProgress(timeString);
      expect(isInProgress).toBe(true);
    });
  });

  describe('Notifications', () => {
    test('should load notifications', async () => {
      const notifications = {
        data: [
          { id: 1, title: 'Alert', message: 'Low attendance' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(notifications);

      const result = await dashboard.loadNotifications();
      expect(result.success).toBe(true);
    });

    test('should mark notification as read', async () => {
      mockHttpClient.put.mockResolvedValue({ success: true });

      const result = await dashboard.markNotificationAsRead(1);
      expect(result.success).toBe(true);
    });
  });

  describe('Certificate', () => {
    test('should download certificate', async () => {
      const pdfData = 'PDF content';
      mockHttpClient.get.mockResolvedValue(pdfData);

      const createElementSpy = jest.spyOn(document, 'createElement');
      const result = await dashboard.downloadCertificate();

      expect(result.success).toBe(true);
      expect(createElementSpy).toHaveBeenCalledWith('a');
      createElementSpy.mockRestore();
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
      expect(mockCacheManager.invalidatePattern).toHaveBeenCalledWith('^student:');
    });
  });
});

describe('ProfileSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="profile-container"></div>';
    mockDashboard = {
      loadProfile: jest.fn(),
      downloadCertificate: jest.fn(),
    };
    section = new ProfileSection(mockDashboard, 'profile-container');
  });

  test('should render profile section', async () => {
    mockDashboard.loadProfile.mockResolvedValue({
      success: true,
      data: {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        rollNumber: '001',
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('John Doe');
  });

  test('should show incomplete fields warning', async () => {
    mockDashboard.loadProfile.mockResolvedValue({
      success: true,
      data: {
        id: 1,
        name: 'John Doe',
        email: null,
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('Incomplete Profile');
  });
});

describe('AttendanceRecordsSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="records-container"></div>';
    mockDashboard = {
      loadAttendanceRecords: jest.fn(),
      exportAttendanceAsCSV: jest.fn(),
    };
    section = new AttendanceRecordsSection(mockDashboard, 'records-container');
  });

  test('should render attendance records', async () => {
    mockDashboard.loadAttendanceRecords.mockResolvedValue({
      success: true,
      data: {
        data: [
          { date: '2024-01-01', subject: 'Math', status: 'PRESENT' },
        ],
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('Math');
  });

  test('should show empty state when no records', async () => {
    mockDashboard.loadAttendanceRecords.mockResolvedValue({
      success: true,
      data: { data: [] },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('No attendance records');
  });
});
