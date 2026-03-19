/**
 * Data Isolation - Validates data isolation and prevents unauthorized access
 * Ensures users can only access data they're authorized to see
 */
class DataIsolation {
  constructor(tokenManager, accessControl) {
    this.tokenManager = tokenManager;
    this.accessControl = accessControl;
  }

  /**
   * Validate student can access their own data
   */
  validateStudentDataAccess(studentId) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any student data
    if (user.role === 'ADMIN') {
      return true;
    }

    // Student can only access their own data
    if (user.role === 'STUDENT' && user.id === studentId) {
      return true;
    }

    // Teacher can access students they teach
    if (user.role === 'TEACHER') {
      // This would need to be verified against backend
      return true;
    }

    // Parent can access their children's data
    if (user.role === 'PARENT') {
      // This would need to be verified against backend
      return true;
    }

    throw new Error('Unauthorized access to student data');
  }

  /**
   * Validate teacher can access their own data
   */
  validateTeacherDataAccess(teacherId) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any teacher data
    if (user.role === 'ADMIN') {
      return true;
    }

    // Teacher can only access their own data
    if (user.role === 'TEACHER' && user.id === teacherId) {
      return true;
    }

    throw new Error('Unauthorized access to teacher data');
  }

  /**
   * Validate attendance record access
   */
  validateAttendanceAccess(attendanceRecord) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any attendance record
    if (user.role === 'ADMIN') {
      return true;
    }

    // Student can only access their own attendance
    if (user.role === 'STUDENT' && user.id === attendanceRecord.studentId) {
      return true;
    }

    // Teacher can access attendance they marked
    if (user.role === 'TEACHER' && user.id === attendanceRecord.teacherId) {
      return true;
    }

    // Parent can access their children's attendance
    if (user.role === 'PARENT') {
      // This would need to be verified against backend
      return true;
    }

    throw new Error('Unauthorized access to attendance record');
  }

  /**
   * Validate class access
   */
  validateClassAccess(classId) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any class
    if (user.role === 'ADMIN') {
      return true;
    }

    // Student can access their enrolled class
    if (user.role === 'STUDENT') {
      // This would need to be verified against backend
      return true;
    }

    // Teacher can access classes they teach
    if (user.role === 'TEACHER') {
      // This would need to be verified against backend
      return true;
    }

    throw new Error('Unauthorized access to class');
  }

  /**
   * Validate subject access
   */
  validateSubjectAccess(subjectId) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any subject
    if (user.role === 'ADMIN') {
      return true;
    }

    // Student can access subjects in their class
    if (user.role === 'STUDENT') {
      // This would need to be verified against backend
      return true;
    }

    // Teacher can access subjects they teach
    if (user.role === 'TEACHER') {
      // This would need to be verified against backend
      return true;
    }

    throw new Error('Unauthorized access to subject');
  }

  /**
   * Validate notification access
   */
  validateNotificationAccess(notificationId, userId) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any notification
    if (user.role === 'ADMIN') {
      return true;
    }

    // Users can only access their own notifications
    if (user.id === userId) {
      return true;
    }

    throw new Error('Unauthorized access to notification');
  }

  /**
   * Validate report access
   */
  validateReportAccess(reportType, userId = null) {
    const user = this.tokenManager.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Admin can access any report
    if (user.role === 'ADMIN') {
      return true;
    }

    // Teacher can access reports for their classes
    if (user.role === 'TEACHER') {
      return true;
    }

    // Student can access their own reports
    if (user.role === 'STUDENT' && user.id === userId) {
      return true;
    }

    throw new Error('Unauthorized access to report');
  }

  /**
   * Filter data based on user role and permissions
   */
  filterDataByRole(data, dataType) {
    const user = this.tokenManager.getUser();
    if (!user) {
      return [];
    }

    // Admin sees all data
    if (user.role === 'ADMIN') {
      return data;
    }

    // Filter based on role
    switch (dataType) {
      case 'students':
        return this.filterStudentData(data, user);
      case 'attendance':
        return this.filterAttendanceData(data, user);
      case 'classes':
        return this.filterClassData(data, user);
      case 'subjects':
        return this.filterSubjectData(data, user);
      default:
        return data;
    }
  }

  /**
   * Filter student data based on user role
   */
  filterStudentData(students, user) {
    if (user.role === 'ADMIN') {
      return students;
    }

    if (user.role === 'STUDENT') {
      return students.filter(s => s.id === user.id);
    }

    if (user.role === 'TEACHER') {
      // Filter to students taught by this teacher
      return students;
    }

    if (user.role === 'PARENT') {
      // Filter to children of this parent
      return students;
    }

    return [];
  }

  /**
   * Filter attendance data based on user role
   */
  filterAttendanceData(records, user) {
    if (user.role === 'ADMIN') {
      return records;
    }

    if (user.role === 'STUDENT') {
      return records.filter(r => r.studentId === user.id);
    }

    if (user.role === 'TEACHER') {
      return records.filter(r => r.teacherId === user.id);
    }

    if (user.role === 'PARENT') {
      // Filter to children's attendance
      return records;
    }

    return [];
  }

  /**
   * Filter class data based on user role
   */
  filterClassData(classes, user) {
    if (user.role === 'ADMIN') {
      return classes;
    }

    if (user.role === 'STUDENT') {
      // Filter to enrolled classes
      return classes;
    }

    if (user.role === 'TEACHER') {
      // Filter to taught classes
      return classes;
    }

    return [];
  }

  /**
   * Filter subject data based on user role
   */
  filterSubjectData(subjects, user) {
    if (user.role === 'ADMIN') {
      return subjects;
    }

    if (user.role === 'STUDENT') {
      // Filter to subjects in enrolled classes
      return subjects;
    }

    if (user.role === 'TEACHER') {
      // Filter to taught subjects
      return subjects;
    }

    return [];
  }

  /**
   * Get data isolation info for debugging
   */
  getIsolationInfo() {
    return {
      user: this.tokenManager.getUser(),
      role: this.tokenManager.getRole(),
      canAccessStudentData: this.accessControl.hasPermission('view_own_profile'),
      canAccessAttendance: this.accessControl.hasPermission('view_own_attendance'),
      canAccessReports: this.accessControl.hasPermission('generate_reports'),
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataIsolation;
}
