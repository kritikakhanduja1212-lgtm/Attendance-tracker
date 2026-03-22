/**
 * Admin Service - Handles all admin-related API calls
 */
class AdminService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * Get pending user approvals
     */
    async getPendingApprovals() {
        try {
            const response = await this.api.get('/admin/approvals/pending');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Approve user
     */
    async approveUser(userId) {
        try {
            const response = await this.api.post(`/admin/approvals/${userId}/approve`, {});
            return {
                success: true,
                data: response,
                message: 'User approved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Reject user
     */
    async rejectUser(userId, reason = '') {
        try {
            const response = await this.api.post(`/admin/approvals/${userId}/reject`, {
                reason
            });
            return {
                success: true,
                data: response,
                message: 'User rejected'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all users
     */
    async getAllUsers() {
        try {
            const response = await this.api.get('/admin/users');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Create user
     */
    async createUser(userData) {
        try {
            const response = await this.api.post('/admin/users', userData);
            return {
                success: true,
                data: response,
                message: 'User created successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Update user
     */
    async updateUser(userId, userData) {
        try {
            const response = await this.api.put(`/admin/users/${userId}`, userData);
            return {
                success: true,
                data: response,
                message: 'User updated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Delete user
     */
    async deleteUser(userId) {
        try {
            const response = await this.api.delete(`/admin/users/${userId}`);
            return {
                success: true,
                data: response,
                message: 'User deleted successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Deactivate user
     */
    async deactivateUser(userId) {
        try {
            const response = await this.api.put(`/admin/users/${userId}/deactivate`, {});
            return {
                success: true,
                data: response,
                message: 'User deactivated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all teachers
     */
    async getAllTeachers() {
        try {
            const response = await this.api.get('/admin/teachers');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Add teacher
     */
    async addTeacher(teacherData) {
        try {
            const response = await this.api.post('/admin/teachers', teacherData);
            return {
                success: true,
                data: response,
                message: 'Teacher added successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all students
     */
    async getAllStudents() {
        try {
            const response = await this.api.get('/admin/students');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Add student
     */
    async addStudent(studentData) {
        try {
            const response = await this.api.post('/admin/students', studentData);
            return {
                success: true,
                data: response,
                message: 'Student added successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all subjects
     */
    async getAllSubjects() {
        try {
            const response = await this.api.get('/admin/subjects');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Create subject
     */
    async createSubject(subjectData) {
        try {
            const response = await this.api.post('/admin/subjects', subjectData);
            return {
                success: true,
                data: response,
                message: 'Subject created successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Assign teacher to subject
     */
    async assignTeacherToSubject(subjectId, teacherId) {
        try {
            const response = await this.api.post(`/admin/subjects/${subjectId}/assign-teacher`, {
                teacherId
            });
            return {
                success: true,
                data: response,
                message: 'Teacher assigned successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all classes
     */
    async getAllClasses() {
        try {
            const response = await this.api.get('/admin/classes');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Create class
     */
    async createClass(classData) {
        try {
            const response = await this.api.post('/admin/classes', classData);
            return {
                success: true,
                data: response,
                message: 'Class created successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Enroll students in class
     */
    async enrollStudentsInClass(classId, studentIds) {
        try {
            const response = await this.api.post(`/admin/classes/${classId}/enroll`, {
                studentIds
            });
            return {
                success: true,
                data: response,
                message: 'Students enrolled successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get system statistics
     */
    async getSystemStatistics() {
        try {
            const response = await this.api.get('/admin/statistics');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: null
            };
        }
    }

    /**
     * Generate reports
     */
    async generateReport(reportType, startDate, endDate, format = 'csv') {
        try {
            const params = new URLSearchParams({
                reportType,
                startDate,
                endDate,
                format
            });
            const response = await this.api.get(`/admin/reports/generate?${params}`);
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get attendance policies
     */
    async getAttendancePolicies() {
        try {
            const response = await this.api.get('/admin/policies/attendance');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: null
            };
        }
    }

    /**
     * Update attendance policies
     */
    async updateAttendancePolicies(policies) {
        try {
            const response = await this.api.put('/admin/policies/attendance', policies);
            return {
                success: true,
                data: response,
                message: 'Policies updated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get all leave requests
     */
    async getAllLeaveRequests() {
        try {
            const response = await this.api.get('/admin/leave-requests');
            return {
                success: true,
                data: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }

    /**
     * Approve leave request
     */
    async approveLeaveRequest(leaveId, remarks = '') {
        try {
            const response = await this.api.post(`/admin/leave-requests/${leaveId}/approve`, {
                remarks
            });
            return {
                success: true,
                data: response,
                message: 'Leave request approved'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
}

// Export singleton instance
const adminService = new AdminService(apiClient);
