/**
 * Unit tests for AccessController
 */

const AccessController = require('./AccessController');

describe('AccessController', () => {
  describe('hasPermission', () => {
    describe('Teacher permissions', () => {
      it('should grant teacher permission to mark attendance', () => {
        expect(AccessController.hasPermission('teacher', 'mark_attendance')).toBe(true);
      });

      it('should grant teacher permission to manage students', () => {
        expect(AccessController.hasPermission('teacher', 'manage_students')).toBe(true);
      });

      it('should grant teacher permission to view all reports', () => {
        expect(AccessController.hasPermission('teacher', 'view_all_reports')).toBe(true);
      });

      it('should grant teacher permission to view all statistics', () => {
        expect(AccessController.hasPermission('teacher', 'view_all_statistics')).toBe(true);
      });

      it('should grant teacher permission to manage schedule', () => {
        expect(AccessController.hasPermission('teacher', 'manage_schedule')).toBe(true);
      });

      it('should grant teacher permission to view own attendance', () => {
        expect(AccessController.hasPermission('teacher', 'view_own_attendance')).toBe(true);
      });

      it('should grant teacher permission to view own statistics', () => {
        expect(AccessController.hasPermission('teacher', 'view_own_statistics')).toBe(true);
      });

      it('should grant teacher permission to view own schedule', () => {
        expect(AccessController.hasPermission('teacher', 'view_own_schedule')).toBe(true);
      });

      it('should grant teacher permission to update profile', () => {
        expect(AccessController.hasPermission('teacher', 'update_profile')).toBe(true);
      });
    });

    describe('Student permissions', () => {
      it('should deny student permission to mark attendance', () => {
        expect(AccessController.hasPermission('student', 'mark_attendance')).toBe(false);
      });

      it('should deny student permission to manage students', () => {
        expect(AccessController.hasPermission('student', 'manage_students')).toBe(false);
      });

      it('should deny student permission to view all reports', () => {
        expect(AccessController.hasPermission('student', 'view_all_reports')).toBe(false);
      });

      it('should deny student permission to view all statistics', () => {
        expect(AccessController.hasPermission('student', 'view_all_statistics')).toBe(false);
      });

      it('should deny student permission to manage schedule', () => {
        expect(AccessController.hasPermission('student', 'manage_schedule')).toBe(false);
      });

      it('should grant student permission to view own attendance', () => {
        expect(AccessController.hasPermission('student', 'view_own_attendance')).toBe(true);
      });

      it('should grant student permission to view own statistics', () => {
        expect(AccessController.hasPermission('student', 'view_own_statistics')).toBe(true);
      });

      it('should grant student permission to view own schedule', () => {
        expect(AccessController.hasPermission('student', 'view_own_schedule')).toBe(true);
      });

      it('should grant student permission to update profile', () => {
        expect(AccessController.hasPermission('student', 'update_profile')).toBe(true);
      });
    });

    describe('Edge cases', () => {
      it('should return false for null role', () => {
        expect(AccessController.hasPermission(null, 'mark_attendance')).toBe(false);
      });

      it('should return false for undefined role', () => {
        expect(AccessController.hasPermission(undefined, 'mark_attendance')).toBe(false);
      });

      it('should return false for empty string role', () => {
        expect(AccessController.hasPermission('', 'mark_attendance')).toBe(false);
      });

      it('should return false for null action', () => {
        expect(AccessController.hasPermission('teacher', null)).toBe(false);
      });

      it('should return false for undefined action', () => {
        expect(AccessController.hasPermission('teacher', undefined)).toBe(false);
      });

      it('should return false for empty string action', () => {
        expect(AccessController.hasPermission('teacher', '')).toBe(false);
      });

      it('should return false for unknown role', () => {
        expect(AccessController.hasPermission('admin', 'mark_attendance')).toBe(false);
      });

      it('should return false for unknown action', () => {
        expect(AccessController.hasPermission('teacher', 'delete_everything')).toBe(false);
      });
    });
  });

  describe('getPermissions', () => {
    it('should return all teacher permissions', () => {
      const permissions = AccessController.getPermissions('teacher');
      expect(permissions).toEqual([
        'mark_attendance',
        'manage_students',
        'view_all_reports',
        'view_all_statistics',
        'manage_schedule',
        'view_own_attendance',
        'view_own_statistics',
        'view_own_schedule',
        'update_profile'
      ]);
    });

    it('should return all student permissions', () => {
      const permissions = AccessController.getPermissions('student');
      expect(permissions).toEqual([
        'view_own_attendance',
        'view_own_statistics',
        'view_own_schedule',
        'update_profile'
      ]);
    });

    it('should return empty array for null role', () => {
      expect(AccessController.getPermissions(null)).toEqual([]);
    });

    it('should return empty array for undefined role', () => {
      expect(AccessController.getPermissions(undefined)).toEqual([]);
    });

    it('should return empty array for empty string role', () => {
      expect(AccessController.getPermissions('')).toEqual([]);
    });

    it('should return empty array for unknown role', () => {
      expect(AccessController.getPermissions('admin')).toEqual([]);
    });
  });

  describe('filterData', () => {
    const sampleData = [
      { id: 'user1', name: 'Alice', userId: 'user1' },
      { id: 'user2', name: 'Bob', userId: 'user2' },
      { id: 'user3', name: 'Charlie', studentId: 'user3' }
    ];

    describe('Teacher data filtering', () => {
      it('should return all data for teacher role', () => {
        const filtered = AccessController.filterData('teacher', 'user1', sampleData);
        expect(filtered).toEqual(sampleData);
        expect(filtered.length).toBe(3);
      });

      it('should return all data for teacher even with different userId', () => {
        const filtered = AccessController.filterData('teacher', 'user999', sampleData);
        expect(filtered).toEqual(sampleData);
        expect(filtered.length).toBe(3);
      });

      it('should return all data for teacher even without userId', () => {
        const filtered = AccessController.filterData('teacher', null, sampleData);
        expect(filtered).toEqual(sampleData);
        expect(filtered.length).toBe(3);
      });
    });

    describe('Student data filtering', () => {
      it('should return only matching data for student by userId', () => {
        const filtered = AccessController.filterData('student', 'user1', sampleData);
        expect(filtered).toEqual([
          { id: 'user1', name: 'Alice', userId: 'user1' }
        ]);
        expect(filtered.length).toBe(1);
      });

      it('should return only matching data for student by studentId', () => {
        const filtered = AccessController.filterData('student', 'user3', sampleData);
        expect(filtered).toEqual([
          { id: 'user3', name: 'Charlie', studentId: 'user3' }
        ]);
        expect(filtered.length).toBe(1);
      });

      it('should return only matching data for student by id', () => {
        const filtered = AccessController.filterData('student', 'user2', sampleData);
        expect(filtered).toEqual([
          { id: 'user2', name: 'Bob', userId: 'user2' }
        ]);
        expect(filtered.length).toBe(1);
      });

      it('should return empty array for student with no matching data', () => {
        const filtered = AccessController.filterData('student', 'user999', sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for student without userId', () => {
        const filtered = AccessController.filterData('student', null, sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for student with undefined userId', () => {
        const filtered = AccessController.filterData('student', undefined, sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for student with empty string userId', () => {
        const filtered = AccessController.filterData('student', '', sampleData);
        expect(filtered).toEqual([]);
      });
    });

    describe('Edge cases', () => {
      it('should return empty array for null role', () => {
        const filtered = AccessController.filterData(null, 'user1', sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for undefined role', () => {
        const filtered = AccessController.filterData(undefined, 'user1', sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for empty string role', () => {
        const filtered = AccessController.filterData('', 'user1', sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for unknown role', () => {
        const filtered = AccessController.filterData('admin', 'user1', sampleData);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for null data', () => {
        const filtered = AccessController.filterData('teacher', 'user1', null);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for undefined data', () => {
        const filtered = AccessController.filterData('teacher', 'user1', undefined);
        expect(filtered).toEqual([]);
      });

      it('should return empty array for non-array data', () => {
        const filtered = AccessController.filterData('teacher', 'user1', 'not an array');
        expect(filtered).toEqual([]);
      });

      it('should handle empty data array', () => {
        const filtered = AccessController.filterData('teacher', 'user1', []);
        expect(filtered).toEqual([]);
      });

      it('should handle data with multiple matching properties', () => {
        const data = [
          { id: 'user1', userId: 'user1', studentId: 'user1', name: 'Alice' }
        ];
        const filtered = AccessController.filterData('student', 'user1', data);
        expect(filtered).toEqual(data);
        expect(filtered.length).toBe(1);
      });
    });
  });
});
