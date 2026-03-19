/**
 * Tests for TeacherDashboard and related components
 */

const TeacherDashboard = require('./TeacherDashboard');
const AssignedStudentsSection = require('./AssignedStudentsSection');
const AttendanceMarkingSection = require('./AttendanceMarkingSection');
const QRCodeSection = require('./QRCodeSection');
const TeacherAttendanceRecordsSection = require('./TeacherAttendanceRecordsSection');
const StudentPerformanceSection = require('./StudentPerformanceSection');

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
  validateAttendanceAccess: jest.fn(),
};

describe('TeacherDashboard', () => {
  let dashboard;

  beforeEach(() => {
    dashboard = new TeacherDashboard(
      mockHttpClient,
      mockCacheManager,
      mockTokenManager,
      mockAccessControl,
      mockDataIsolation
    );

    mockTokenManager.getUser.mockReturnValue({
      id: 1,
      role: 'TEACHER',
      name: 'Dr. Smith',
    });
  });

  describe('Initialization', () => {
    test('should initialize dashboard successfully', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {});
      mockHttpClient.get.mockResolvedValue({ data: [] });

      const result = await dashboard.initialize();
      expect(result.success).toBe(true);
    });

    test('should enforce teacher role', async () => {
      mockAccessControl.enforceRole.mockImplementation(() => {
        throw new Error('Not a teacher');
      });

      const result = await dashboard.initialize();
      expect(result.success).toBe(false);
    });
  });

  describe('Assigned Students', () => {
    test('should load assigned students', async () => {
      const students = {
        data: [
          { id: 1, name: 'John', rollNumber: '001' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(students);

      const result = await dashboard.loadAssignedStudents();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(students);
    });

    test('should filter students by search term', () => {
      const students = [
        { name: 'John Doe', rollNumber: '001' },
        { name: 'Jane Smith', rollNumber: '002' },
      ];

      const filtered = dashboard.filterStudents(students, 'John');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('John Doe');
    });

    test('should sort students by column', () => {
      const students = [
        { name: 'John', rollNumber: '002' },
        { name: 'Alice', rollNumber: '001' },
      ];

      const sorted = dashboard.sortStudents(students, 'name', 'asc');
      expect(sorted[0].name).toBe('Alice');
      expect(sorted[1].name).toBe('John');
    });
  });

  describe('Attendance Marking', () => {
    test('should mark individual attendance', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const result = await dashboard.markIndividualAttendance(
        '001',
        1,
        '2024-01-01',
        'PRESENT'
      );

      expect(result.success).toBe(true);
    });

    test('should prevent marking future attendance', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);

      const result = await dashboard.markIndividualAttendance(
        '001',
        1,
        futureDate.toISOString().split('T')[0],
        'PRESENT'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('future');
    });

    test('should mark bulk attendance', async () => {
      mockHttpClient.post.mockResolvedValue({ success: true });

      const records = [
        { rollNumber: '001', status: 'PRESENT' },
        { rollNumber: '002', status: 'ABSENT' },
      ];

      const result = await dashboard.markBulkAttendance(1, '2024-01-01', records);
      expect(result.success).toBe(true);
    });

    test('should reject empty bulk records', async () => {
      const result = await dashboard.markBulkAttendance(1, '2024-01-01', []);
      expect(result.success).toBe(false);
    });
  });

  describe('QR Code', () => {
    test('should generate QR code', async () => {
      const qrData = {
        imageData: 'base64data',
        validityMinutes: 60,
      };
      mockHttpClient.post.mockResolvedValue(qrData);

      const result = await dashboard.generateQRCode(1, '2024-01-01');
      expect(result.success).toBe(true);
    });
  });

  describe('Attendance Records', () => {
    test('should load attendance records', async () => {
      const records = {
        data: [
          { date: '2024-01-01', status: 'PRESENT' },
        ],
      };
      mockHttpClient.get.mockResolvedValue(records);

      const result = await dashboard.loadAttendanceRecords();
      expect(result.success).toBe(true);
    });

    test('should format attendance records', () => {
      const records = [
        { date: '2024-01-01', status: 'PRESENT' },
        { date: '2024-01-02', status: 'ABSENT' },
      ];

      const formatted = dashboard.formatAttendanceRecords(records);
      expect(formatted).toHaveLength(2);
      expect(formatted[0].statusClass).toBe('status-present');
      expect(formatted[1].statusClass).toBe('status-absent');
    });
  });

  describe('Reports', () => {
    test('should export attendance report', async () => {
      mockHttpClient.get.mockResolvedValue('report data');

      const result = await dashboard.exportAttendanceReport('csv');
      expect(result.success).toBe(true);
    });

    test('should reject invalid export format', async () => {
      const result = await dashboard.exportAttendanceReport('invalid');
      expect(result.success).toBe(false);
    });
  });

  describe('Class Information', () => {
    test('should load class information', async () => {
      const classInfo = { id: 1, name: 'Class A' };
      mockHttpClient.get.mockResolvedValue(classInfo);

      const result = await dashboard.loadClassInformation(1);
      expect(result.success).toBe(true);
    });

    test('should update class information', async () => {
      mockHttpClient.put.mockResolvedValue({ success: true });

      const result = await dashboard.updateClassInformation(1, { name: 'Updated' });
      expect(result.success).toBe(true);
    });
  });

  describe('Student Performance', () => {
    test('should load student performance', async () => {
      const performance = {
        data: [
          { studentName: 'John', attendance: 85 },
        ],
      };
      mockHttpClient.get.mockResolvedValue(performance);

      const result = await dashboard.loadStudentPerformance();
      expect(result.success).toBe(true);
    });

    test('should get performance status badge', () => {
      const goodBadge = dashboard.getPerformanceStatusBadge(85);
      expect(goodBadge.class).toBe('status-good');

      const warningBadge = dashboard.getPerformanceStatusBadge(70);
      expect(warningBadge.class).toBe('status-warning');

      const criticalBadge = dashboard.getPerformanceStatusBadge(50);
      expect(criticalBadge.class).toBe('status-danger');
    });
  });

  describe('Cleanup', () => {
    test('should cleanup on destroy', () => {
      dashboard.destroy();
      expect(mockCacheManager.invalidatePattern).toHaveBeenCalledWith('^teacher:');
    });
  });
});

describe('AssignedStudentsSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="students-container"></div>';
    mockDashboard = {
      loadAssignedStudents: jest.fn(),
      filterStudents: jest.fn(),
    };
    section = new AssignedStudentsSection(mockDashboard, 'students-container');
  });

  test('should render assigned students', async () => {
    mockDashboard.loadAssignedStudents.mockResolvedValue({
      success: true,
      data: {
        data: [
          { rollNumber: '001', name: 'John', branch: 'CSE' },
        ],
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('John');
  });
});

describe('QRCodeSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="qr-container"></div>';
    mockDashboard = {
      generateQRCode: jest.fn(),
    };
    section = new QRCodeSection(mockDashboard, 'qr-container');
  });

  test('should render QR section', () => {
    section.render();
    expect(section.container.innerHTML).toContain('QR Code');
  });

  test('should calculate time left correctly', () => {
    section.expiresAt = new Date(Date.now() + 60000);
    const timeLeft = section.getTimeLeft();
    expect(timeLeft).toMatch(/\d+:\d+/);
  });

  test('should detect expired QR code', () => {
    section.expiresAt = new Date(Date.now() - 1000);
    expect(section.isExpired()).toBe(true);
  });
});

describe('StudentPerformanceSection', () => {
  let section;
  let mockDashboard;

  beforeEach(() => {
    document.body.innerHTML = '<div id="performance-container"></div>';
    mockDashboard = {
      loadStudentPerformance: jest.fn(),
      getPerformanceStatusBadge: jest.fn(),
    };
    section = new StudentPerformanceSection(mockDashboard, 'performance-container');
  });

  test('should render performance data', async () => {
    mockDashboard.loadStudentPerformance.mockResolvedValue({
      success: true,
      data: {
        data: [
          { studentName: 'John', attendance: 85 },
        ],
      },
    });

    await section.render();
    expect(section.container.innerHTML).toContain('John');
  });

  test('should calculate summary correctly', () => {
    section.performance = [
      { studentName: 'John', attendance: 80, participation: 8, assignment: 85 },
      { studentName: 'Jane', attendance: 90, participation: 9, assignment: 95 },
    ];

    const summary = section.calculateSummary();
    expect(summary.avgAttendance).toBe(85);
    expect(summary.avgParticipation).toBe(8.5);
    expect(summary.atRisk).toBe(0);
  });
});
