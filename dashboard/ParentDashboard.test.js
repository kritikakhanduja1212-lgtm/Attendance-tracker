/**
 * Tests for ParentDashboard and cross-cutting features
 */

const ParentDashboard = require('./ParentDashboard');
const ChildSelectionSection = require('./ChildSelectionSection');
const ChildAttendanceSection = require('./ChildAttendanceSection');
const NotificationManager = require('../api/NotificationManager');
const OfflineManager = require('../api/OfflineManager');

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
};

describe('ParentDashboard', () => {
  let dashboard;

  beforeEach(() => {
    dashboard = new ParentDashboard(
      mockHttpClient,
      mockCacheManager,
      mockTokenManager,
      mockAccessControl,
      mockDataIsolation
    );

    mockTokenManager.getUser.mockReturnValue({
      id: 1,
      role: 'PARENT',
      name: 'Parent User',
    });
  });

  describe('Initialization', () => {
    test('should initialize dashboard successfully', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {});
      mockHttpClient.get.mockResolvedValue({
        data: [{ id: 1, name: 'Child', rollNumber: '001' }],
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(true);
    });

    test('should enforce parent role', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {
        throw new Error('Not a parent');
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(false);
    });
  });

  describe('Children Management', () => {
    test('should load children', async () => {
      const children = {
        data: [
          { id: 1, name: 'Child 1', rollNumber: '001' },
          { id: 2, name: 'Child 2', rollNumber: '002' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(children);

      const result = await dashboard.loadChildren();
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
    });

    test('should switch child', () => {
      dashboard.selectedChild = { id: 1, name: 'Child 1' };
      const result = dashboard.switchChild(1);
      expect(result.success).toBe(true);
    });
  });

  describe('Attendance', () => {
    test('should load child attendance', async () => {
      const attendance = {
        percentage: 85,
        totalClasses: 100,
        presentCount: 85,
      };
      mockHttpClient.get.mockResolvedValue(attendance);

      const result = await dashboard.loadChildAttendance(1);
      expect(result.success).toBe(true);
    });

    test('should format attendance data', () => {
      const data = {
        percentage: 85,
        totalClasses: 100,
        presentCount: 85,
        absentCount: 10,
        lateCount: 5,
      };

      const formatted = dashboard.formatAttendanceData(data);
      expect(formatted.percentage).toBe(85);
      expect(formatted.totalClasses).toBe(100);
    });

    test('should get attendance status badge', () => {
      const goodBadge = dashboard.getAttendanceStatusBadge(85);
      expect(goodBadge.class).toBe('status-good');

      const warningBadge = dashboard.getAttendanceStatusBadge(70);
      expect(warningBadge.class).toBe('status-warning');

      const criticalBadge = dashboard.getAttendanceStatusBadge(50);
      expect(criticalBadge.class).toBe('status-danger');
    });
  });

  describe('Notifications', () => {
    test('should load child notifications', async () => {
      const notifications = {
        data: [
          { id: 1, title: 'Alert', message: 'Low attendance' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(notifications);

      const result = await dashboard.loadChildNotifications(1);
      expect(result.success).toBe(true);
    });
  });

  describe('Performance', () => {
    test('should load child performance', async () => {
      const performance = {
        attendance: 85,
        participation: 8,
        assignment: 90,
      };
      mockHttpClient.get.mockResolvedValue(performance);

      const result = await dashboard.loadChildPerformance(1);
      expect(result.success).toBe(true);
    });
  });

  describe('Cleanup', () => {
    test('should cleanup on destroy', () => {
      dashboard.destroy();
      expect(mockCacheManager.invalidatePattern).toHaveBeenCalledWith('^parent:');
    });
  });
});

describe('ChildSelectionSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="child-selection"></div>';
    mockDashboard = {
      loadChildren: jest.fn(),
      selectedChild: null,
      switchChild: jest.fn(),
    };
    section = new ChildSelectionSection(mockDashboard, 'child-selection');
  });

  test('should render children', async () => {
    mockDashboard.loadChildren.mockResolvedValue({
      success: true,
      data: [
        { id: 1, name: 'Child 1', rollNumber: '001', branch: 'CSE' },
      ],
    });

    await section.render();
    expect(section.container.innerHTML).toContain('Child 1');
  });
});

describe('ChildAttendanceSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="child-attendance"></div>';
    mockDashboard = {
      selectedChild: { id: 1, name: 'Child 1' },
      loadChildAttendance: jest.fn(),
      formatAttendanceData: jest.fn(),
      getAttendanceStatusBadge: jest.fn(),
    };
    section = new ChildAttendanceSection(mockDashboard, 'child-attendance');
  });

  test('should render attendance', async () => {
    mockDashboard.loadChildAttendance.mockResolvedValue({
      success: true,
      data: { percentage: 85, totalClasses: 100 },
    });
    mockDashboard.formatAttendanceData.mockReturnValue({
      percentage: 85,
      totalClasses: 100,
      presentCount: 85,
      absentCount: 10,
      lateCount: 5,
      records: [],
    });
    mockDashboard.getAttendanceStatusBadge.mockReturnValue({
      class: 'status-good',
      text: '✓ Good',
    });

    await section.render();
    expect(section.container.innerHTML).toContain('85%');
  });
});

describe('NotificationManager', () => {
  let manager;

  beforeEach(() => {
    manager = new NotificationManager();
  });

  test('should add listener', () => {
    const callback = jest.fn();
    manager.addListener(callback);
    expect(manager.listeners).toContain(callback);
  });

  test('should remove listener', () => {
    const callback = jest.fn();
    manager.addListener(callback);
    manager.removeListener(callback);
    expect(manager.listeners).not.toContain(callback);
  });

  test('should notify listeners', () => {
    const callback = jest.fn();
    manager.addListener(callback);

    const notification = { title: 'Test', message: 'Test message' };
    manager.notifyListeners(notification);

    expect(callback).toHaveBeenCalledWith(notification);
  });

  test('should get status', () => {
    const status = manager.getStatus();
    expect(status).toHaveProperty('isConnected');
    expect(status).toHaveProperty('reconnectAttempts');
    expect(status).toHaveProperty('listenerCount');
  });
});

describe('OfflineManager', () => {
  let manager;

  beforeEach(() => {
    manager = new OfflineManager();
  });

  test('should initialize', async () => {
    await manager.initializeDB();
    expect(manager.db).toBeDefined();
  });

  test('should get status', () => {
    const status = manager.getStatus();
    expect(status).toHaveProperty('isOnline');
    expect(status).toHaveProperty('queueSize');
    expect(status).toHaveProperty('dbReady');
  });

  test('should detect online status', () => {
    expect(manager.isOnline).toBe(navigator.onLine);
  });
});
