/**
 * Dashboard Integration - Connects dashboards to backend APIs
 */
class DashboardIntegration {
    /**
     * Load student dashboard data
     */
    static async loadStudentDashboard() {
        try {
            // Check authentication
            if (!apiClient.isAuthenticated()) {
                window.location.href = 'index.html';
                return;
            }

            // Load user profile
            const profileResult = await authService.getProfile();
            if (profileResult.success) {
                const userName = document.getElementById('userName');
                if (userName) {
                    userName.textContent = `Welcome, ${profileResult.user.username}!`;
                }
            }

            // Load attendance statistics
            const user = authService.getStoredUser();
            if (user && user.rollNo) {
                const statsResult = await studentService.getAttendanceStatistics(user.rollNo);
                if (statsResult.success && statsResult.data) {
                    const attendancePercentageEl = document.getElementById('attendancePercentage');
                    const attendanceStatusEl = document.getElementById('attendanceStatus');
                    
                    if (attendancePercentageEl) {
                        const percentage = statsResult.data.percentage || 0;
                        attendancePercentageEl.textContent = `${percentage}%`;
                        
                        // Show status badge
                        const statusEl = document.createElement('div');
                        if (percentage >= 75) {
                            statusEl.className = 'status-badge status-good';
                            statusEl.textContent = '✓ Good attendance';
                        } else if (percentage >= 60) {
                            statusEl.className = 'status-badge status-warning';
                            statusEl.textContent = '⚠ Needs improvement';
                        } else {
                            statusEl.className = 'status-badge status-danger';
                            statusEl.textContent = '❌ Below threshold';
                        }
                        
                        if (attendanceStatusEl) {
                            attendanceStatusEl.innerHTML = '';
                            attendanceStatusEl.appendChild(statusEl);
                        }
                    }
                }
            }

            // Load notifications
            const notificationsResult = await studentService.getNotifications();
            if (notificationsResult.success && notificationsResult.data) {
                const notificationContent = document.getElementById('notificationContent');
                if (notificationContent) {
                    if (notificationsResult.data.length > 0) {
                        notificationContent.innerHTML = `<strong>${notificationsResult.data.length} new notifications</strong>`;
                    } else {
                        notificationContent.textContent = 'No new notifications';
                    }
                }
            }
        } catch (error) {
            console.error('Error loading student dashboard:', error);
            UIHelper.showToast('Error loading dashboard data', 'error');
        }
    }

    /**
     * Load teacher dashboard data
     */
    static async loadTeacherDashboard() {
        try {
            // Check authentication
            if (!apiClient.isAuthenticated()) {
                window.location.href = 'index.html';
                return;
            }

            // Load user profile
            const profileResult = await authService.getProfile();
            if (profileResult.success) {
                const userName = document.getElementById('userName');
                if (userName) {
                    userName.textContent = `Welcome, ${profileResult.user.username}!`;
                }
            }

            // Load assigned students
            const studentsResult = await teacherService.getAssignedStudents();
            if (studentsResult.success && studentsResult.data) {
                const studentCountEl = document.getElementById('studentCount');
                if (studentCountEl) {
                    studentCountEl.textContent = studentsResult.data.length || 0;
                }
            }

            // Load statistics
            const statsResult = await teacherService.getStatistics();
            if (statsResult.success && statsResult.data) {
                const totalClassesEl = document.getElementById('totalClasses');
                if (totalClassesEl) {
                    totalClassesEl.textContent = statsResult.data.totalClasses || 0;
                }
            }
        } catch (error) {
            console.error('Error loading teacher dashboard:', error);
            UIHelper.showToast('Error loading dashboard data', 'error');
        }
    }

    /**
     * Load admin dashboard data
     */
    static async loadAdminDashboard() {
        try {
            // Check authentication
            if (!apiClient.isAuthenticated()) {
                window.location.href = 'index.html';
                return;
            }

            // Load user profile
            const profileResult = await authService.getProfile();
            if (profileResult.success) {
                const userName = document.getElementById('userName');
                if (userName) {
                    userName.textContent = `Welcome, ${profileResult.user.username}!`;
                }
            }

            // Load system statistics
            const statsResult = await adminService.getSystemStatistics();
            if (statsResult.success && statsResult.data) {
                const totalUsersEl = document.getElementById('totalUsers');
                const totalStudentsEl = document.getElementById('totalStudents');
                const totalTeachersEl = document.getElementById('totalTeachers');
                const pendingApprovalsEl = document.getElementById('pendingApprovals');

                if (totalUsersEl) totalUsersEl.textContent = statsResult.data.totalUsers || 0;
                if (totalStudentsEl) totalStudentsEl.textContent = statsResult.data.totalStudents || 0;
                if (totalTeachersEl) totalTeachersEl.textContent = statsResult.data.totalTeachers || 0;
                if (pendingApprovalsEl) pendingApprovalsEl.textContent = statsResult.data.pendingApprovals || 0;
            }

            // Load pending approvals
            const approvalsResult = await adminService.getPendingApprovals();
            if (approvalsResult.success && approvalsResult.data) {
                const approvalsTableBody = document.getElementById('approvalsTableBody');
                if (approvalsTableBody) {
                    approvalsTableBody.innerHTML = '';
                    
                    if (approvalsResult.data.length === 0) {
                        approvalsTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px;">No pending approvals</td></tr>';
                    } else {
                        approvalsResult.data.forEach(user => {
                            const row = approvalsTableBody.insertRow();
                            row.innerHTML = `
                                <td>${user.username}</td>
                                <td>${user.email}</td>
                                <td>${user.role}</td>
                                <td>
                                    <button class="btn btn-success btn-sm" onclick="approveUser(${user.userId})">Approve</button>
                                    <button class="btn btn-danger btn-sm" onclick="rejectUser(${user.userId})">Reject</button>
                                </td>
                            `;
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Error loading admin dashboard:', error);
            UIHelper.showToast('Error loading dashboard data', 'error');
        }
    }

    /**
     * Load parent dashboard data
     */
    static async loadParentDashboard() {
        try {
            // Check authentication
            if (!apiClient.isAuthenticated()) {
                window.location.href = 'index.html';
                return;
            }

            // Load user profile
            const profileResult = await authService.getProfile();
            if (profileResult.success) {
                const userName = document.getElementById('userName');
                if (userName) {
                    userName.textContent = `Welcome, ${profileResult.user.username}!`;
                }
            }

            // Load children
            const childrenResult = await parentService.getChildren();
            if (childrenResult.success && childrenResult.data) {
                const childrenListEl = document.getElementById('childrenList');
                if (childrenListEl) {
                    childrenListEl.innerHTML = '';
                    
                    if (childrenResult.data.length === 0) {
                        childrenListEl.innerHTML = '<p>No children linked to your account</p>';
                    } else {
                        childrenResult.data.forEach(child => {
                            const childCard = document.createElement('div');
                            childCard.className = 'dashboard-card';
                            childCard.innerHTML = `
                                <h3>${child.name}</h3>
                                <p>Roll No: ${child.rollNo}</p>
                                <p>Branch: ${child.branch}</p>
                                <button class="action-btn" onclick="viewChildAttendance('${child.rollNo}')">View Attendance</button>
                            `;
                            childrenListEl.appendChild(childCard);
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Error loading parent dashboard:', error);
            UIHelper.showToast('Error loading dashboard data', 'error');
        }
    }

    /**
     * Handle QR code attendance marking
     */
    static async markAttendanceViaQR(qrCode) {
        try {
            UIHelper.showLoadingOverlay('Marking attendance...');
            
            const user = authService.getStoredUser();
            const result = await studentService.markAttendanceViaQR(qrCode, user.rollNo);
            
            UIHelper.hideLoadingOverlay();
            
            if (result.success) {
                UIHelper.showToast('Attendance marked successfully!', 'success');
                return true;
            } else {
                UIHelper.showToast(result.message || 'Failed to mark attendance', 'error');
                return false;
            }
        } catch (error) {
            UIHelper.hideLoadingOverlay();
            UIHelper.showToast('Error marking attendance', 'error');
            return false;
        }
    }

    /**
     * Handle leave request submission
     */
    static async submitLeaveRequest(leaveData) {
        try {
            UIHelper.showLoadingOverlay('Submitting leave request...');
            
            const result = await studentService.submitLeaveRequest(leaveData);
            
            UIHelper.hideLoadingOverlay();
            
            if (result.success) {
                UIHelper.showToast('Leave request submitted successfully!', 'success');
                return true;
            } else {
                UIHelper.showToast(result.message || 'Failed to submit leave request', 'error');
                return false;
            }
        } catch (error) {
            UIHelper.hideLoadingOverlay();
            UIHelper.showToast('Error submitting leave request', 'error');
            return false;
        }
    }

    /**
     * Handle user approval
     */
    static async approveUser(userId) {
        try {
            UIHelper.showLoadingOverlay('Approving user...');
            
            const result = await adminService.approveUser(userId);
            
            UIHelper.hideLoadingOverlay();
            
            if (result.success) {
                UIHelper.showToast('User approved successfully!', 'success');
                // Reload dashboard
                DashboardIntegration.loadAdminDashboard();
                return true;
            } else {
                UIHelper.showToast(result.message || 'Failed to approve user', 'error');
                return false;
            }
        } catch (error) {
            UIHelper.hideLoadingOverlay();
            UIHelper.showToast('Error approving user', 'error');
            return false;
        }
    }

    /**
     * Handle user rejection
     */
    static async rejectUser(userId) {
        try {
            UIHelper.showConfirmDialog(
                'Are you sure you want to reject this user?',
                async () => {
                    UIHelper.showLoadingOverlay('Rejecting user...');
                    
                    const result = await adminService.rejectUser(userId, 'Rejected by admin');
                    
                    UIHelper.hideLoadingOverlay();
                    
                    if (result.success) {
                        UIHelper.showToast('User rejected successfully!', 'success');
                        // Reload dashboard
                        DashboardIntegration.loadAdminDashboard();
                    } else {
                        UIHelper.showToast(result.message || 'Failed to reject user', 'error');
                    }
                }
            );
        } catch (error) {
            UIHelper.showToast('Error rejecting user', 'error');
        }
    }

    /**
     * Handle logout
     */
    static async logout() {
        try {
            await authService.logout();
            UIHelper.showToast('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            console.error('Logout error:', error);
            // Force logout even if API fails
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        }
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            DashboardIntegration.logout();
        });
    }
});
