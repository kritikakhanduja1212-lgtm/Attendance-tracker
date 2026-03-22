package com.banasthali.attendance.service;

import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserApprovalService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Get all pending user approvals
     */
    public List<User> getPendingApprovals() {
        return userRepository.findAll().stream()
            .filter(u -> !u.getIsApproved())
            .collect(Collectors.toList());
    }

    /**
     * Get count of pending approvals
     */
    public int getPendingApprovalsCount() {
        return (int) userRepository.findAll().stream()
            .filter(u -> !u.getIsApproved())
            .count();
    }

    /**
     * Approve a user registration
     */
    @Transactional
    public void approveUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getIsApproved()) {
            throw new RuntimeException("User is already approved");
        }

        user.setIsApproved(true);
        userRepository.save(user);

        // Send approval notification
        notificationService.sendNotification(
            userId,
            "Account Approved",
            "Your account has been approved by the administrator. You can now login.",
            "USER_APPROVED"
        );
    }

    /**
     * Reject a user registration
     */
    @Transactional
    public void rejectUser(Long userId, String reason) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getIsApproved()) {
            throw new RuntimeException("Cannot reject an already approved user");
        }

        user.setIsActive(false);
        userRepository.save(user);

        // Send rejection notification
        notificationService.sendNotification(
            userId,
            "Account Rejected",
            "Your account registration has been rejected. Reason: " + reason,
            "USER_REJECTED"
        );
    }

    /**
     * Deactivate a user account
     */
    @Transactional
    public void deactivateUser(Long userId, String reason) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        user.setIsActive(false);
        userRepository.save(user);

        // Send deactivation notification
        notificationService.sendNotification(
            userId,
            "Account Deactivated",
            "Your account has been deactivated. Reason: " + reason,
            "USER_DEACTIVATED"
        );
    }

    /**
     * Activate a user account
     */
    @Transactional
    public void activateUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getIsActive()) {
            user.setIsActive(true);
            userRepository.save(user);

            // Send activation notification
            notificationService.sendNotification(
                userId,
                "Account Activated",
                "Your account has been activated. You can now login.",
                "USER_ACTIVATED"
            );
        }
    }

    /**
     * Get approval statistics
     */
    public ApprovalStatistics getApprovalStatistics() {
        List<User> allUsers = userRepository.findAll();

        long pending = allUsers.stream()
            .filter(u -> !u.getIsApproved())
            .count();

        long approved = allUsers.stream()
            .filter(u -> u.getIsApproved() && u.getIsActive())
            .count();

        long rejected = allUsers.stream()
            .filter(u -> u.getIsApproved() && !u.getIsActive())
            .count();

        long total = allUsers.size();

        return new ApprovalStatistics((int) pending, (int) approved, (int) rejected, (int) total);
    }

    /**
     * Get users by role
     */
    public List<User> getUsersByRole(String role) {
        return userRepository.findAll().stream()
            .filter(u -> u.getRole().equals(role))
            .collect(Collectors.toList());
    }

    /**
     * Get pending users by role
     */
    public List<User> getPendingUsersByRole(String role) {
        return userRepository.findAll().stream()
            .filter(u -> u.getRole().equals(role) && !u.getIsApproved())
            .collect(Collectors.toList());
    }

    /**
     * Bulk approve users
     */
    @Transactional
    public int bulkApproveUsers(List<Long> userIds) {
        int count = 0;
        for (Long userId : userIds) {
            try {
                approveUser(userId);
                count++;
            } catch (Exception e) {
                System.err.println("Error approving user " + userId + ": " + e.getMessage());
            }
        }
        return count;
    }

    /**
     * Bulk reject users
     */
    @Transactional
    public int bulkRejectUsers(List<Long> userIds, String reason) {
        int count = 0;
        for (Long userId : userIds) {
            try {
                rejectUser(userId, reason);
                count++;
            } catch (Exception e) {
                System.err.println("Error rejecting user " + userId + ": " + e.getMessage());
            }
        }
        return count;
    }

    /**
     * Inner class for approval statistics
     */
    public static class ApprovalStatistics {
        public int pending;
        public int approved;
        public int rejected;
        public int total;

        public ApprovalStatistics(int pending, int approved, int rejected, int total) {
            this.pending = pending;
            this.approved = approved;
            this.rejected = rejected;
            this.total = total;
        }
    }
}
