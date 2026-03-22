/**
 * Student Service - Handles all student-related API calls
 */
class StudentService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * Get student profile
     */
    async getProfile() {
        try {
            const response = await this.api.get('/students/profile');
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
     * Update student profile
     */
    async updateProfile(profileData) {
        try {
            const response = await this.api.put('/students/profile', profileData);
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
     * Get attendance records
     */
    async getAttendance(rollNo, startDate, endDate) {
        try {
            const params = new URLSearchParams({
                rollNo,
                startDate,
                endDate
            });
            const response = await this.api.get(`/students/attendance?${params}`);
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
     * Get attendance statistics
     */
    async getAttendanceStatistics(rollNo) {
        try {
            const response = await this.api.get(`/students/attendance/statistics?rollNo=${rollNo}`);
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
     * Mark attendance via QR code
     */
    async markAttendanceViaQR(qrCode, rollNo) {
        try {
            const response = await this.api.post('/students/attendance/qr-scan', {
                qrCode,
                rollNo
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
     * Get class schedule
     */
    async getSchedule() {
        try {
            const response = await this.api.get('/students/schedule');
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
     * Get leaderboard
     */
    async getLeaderboard() {
        try {
            const response = await this.api.get('/students/leaderboard');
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
     * Get notifications
     */
    async getNotifications() {
        try {
            const response = await this.api.get('/students/notifications');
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
     * Mark notification as read
     */
    async markNotificationAsRead(notificationId) {
        try {
            const response = await this.api.put(`/students/notifications/${notificationId}/read`, {});
            return {
                success: true,
                message: 'Notification marked as read'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Submit leave request
     */
    async submitLeaveRequest(leaveData) {
        try {
            const response = await this.api.post('/students/leave-request', {
                rollNo: leaveData.rollNo,
                reason: leaveData.reason,
                startDate: leaveData.startDate,
                endDate: leaveData.endDate
            });
            return {
                success: true,
                data: response,
                message: 'Leave request submitted successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get leave requests
     */
    async getLeaveRequests(rollNo) {
        try {
            const response = await this.api.get(`/students/leave-requests?rollNo=${rollNo}`);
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
}

// Export singleton instance
const studentService = new StudentService(apiClient);
