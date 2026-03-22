/**
 * Teacher Service - Handles all teacher-related API calls
 */
class TeacherService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * Get assigned students
     */
    async getAssignedStudents() {
        try {
            const response = await this.api.get('/teachers/students');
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
     * Mark attendance for single student
     */
    async markAttendance(rollNo, subjectId, date, status, remarks = '') {
        try {
            const response = await this.api.post('/teachers/attendance/mark', {
                rollNo,
                subjectId,
                date,
                status,
                remarks
            });
            return {
                success: true,
                data: response,
                message: 'Attendance marked successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Mark attendance in bulk
     */
    async markBulkAttendance(attendanceData) {
        try {
            const response = await this.api.post('/teachers/attendance/bulk', {
                records: attendanceData
            });
            return {
                success: true,
                data: response,
                message: 'Bulk attendance marked successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Generate QR code
     */
    async generateQRCode(subjectId) {
        try {
            const response = await this.api.post('/teachers/qrcode/generate', {
                subjectId
            });
            return {
                success: true,
                data: response,
                message: 'QR code generated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get QR code details
     */
    async getQRCode(qrId) {
        try {
            const response = await this.api.get(`/teachers/qrcode/${qrId}`);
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
     * Get attendance records
     */
    async getAttendanceRecords(subjectId, startDate, endDate) {
        try {
            const params = new URLSearchParams({
                subjectId,
                startDate,
                endDate
            });
            const response = await this.api.get(`/teachers/attendance?${params}`);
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
     * Export attendance
     */
    async exportAttendance(subjectId, format = 'csv') {
        try {
            const response = await this.api.get(`/teachers/attendance/export?subjectId=${subjectId}&format=${format}`);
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
     * Get teacher profile
     */
    async getProfile() {
        try {
            const response = await this.api.get('/teachers/profile');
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
     * Update teacher profile
     */
    async updateProfile(profileData) {
        try {
            const response = await this.api.put('/teachers/profile', profileData);
            return {
                success: true,
                data: response,
                message: 'Profile updated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get teacher statistics
     */
    async getStatistics() {
        try {
            const response = await this.api.get('/teachers/statistics');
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
     * Get leave requests
     */
    async getLeaveRequests() {
        try {
            const response = await this.api.get('/teachers/leave-requests');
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
    async approveLeaveRequest(leaveId) {
        try {
            const response = await this.api.post(`/teachers/leave-requests/${leaveId}/approve`, {});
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

    /**
     * Reject leave request
     */
    async rejectLeaveRequest(leaveId, reason = '') {
        try {
            const response = await this.api.post(`/teachers/leave-requests/${leaveId}/reject`, {
                reason
            });
            return {
                success: true,
                data: response,
                message: 'Leave request rejected'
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
const teacherService = new TeacherService(apiClient);
