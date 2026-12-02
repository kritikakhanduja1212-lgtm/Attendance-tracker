/**
 * Parent Service - Handles all parent-related API calls
 */
class ParentService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * Get children list
     */
    async getChildren() {
        try {
            const response = await this.api.get('/parents/children');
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
     * Get child attendance
     */
    async getChildAttendance(childId, startDate, endDate) {
        try {
            const params = new URLSearchParams();
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);
            
            const response = await this.api.get(`/parents/children/${childId}/attendance?${params}`);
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
     * Get child notifications
     */
    async getChildNotifications(childId) {
        try {
            const response = await this.api.get(`/parents/children/${childId}/notifications`);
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
     * Get child leave requests
     */
    async getChildLeaveRequests(rollNo) {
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

    /**
     * Get child performance
     */
    async getChildPerformance(childId) {
        try {
            const response = await this.api.get(`/parents/children/${childId}/performance`);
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
     * Get child timetable
     */
    async getChildTimetable(childId) {
        try {
            const response = await this.api.get(`/parents/children/${childId}/timetable`);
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
     * Get parent profile
     */
    async getProfile() {
        try {
            const response = await this.api.get('/parents/profile');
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
     * Update parent profile
     */
    async updateProfile(profileData) {
        try {
            const response = await this.api.put('/parents/profile', {
                name: profileData.name,
                phone: profileData.phone,
                address: profileData.address,
                occupation: profileData.occupation
            });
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
     * Get parent notifications
     */
    async getNotifications() {
        try {
            const response = await this.api.get('/parents/notifications');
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
const parentService = new ParentService(apiClient);
