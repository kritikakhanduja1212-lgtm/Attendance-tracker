package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.model.LeaveRequest;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.LeaveRequestRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveWorkflowService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AttendanceMarkingService attendanceMarkingService;

    /**
     * Submit a leave request
     */
    @Transactional
    public LeaveRequestDTO submitLeaveRequest(String rollNo, String reason, LocalDate startDate, LocalDate endDate) {
        // Validate dates
        if (endDate.isBefore(startDate)) {
            throw new RuntimeException("End date cannot be before start date");
        }

        // Check for overlapping leave requests
        List<LeaveRequest> overlapping = leaveRequestRepository.findByRollNo(rollNo).stream()
            .filter(lr -> lr.getStatus() == LeaveRequest.LeaveStatus.APPROVED)
            .filter(lr -> !lr.getEndDate().isBefore(startDate) && !lr.getStartDate().isAfter(endDate))
            .collect(Collectors.toList());

        if (!overlapping.isEmpty()) {
            throw new RuntimeException("Leave already approved for this period");
        }

        // Create leave request
        LeaveRequest request = new LeaveRequest();
        request.setRollNo(rollNo);
        request.setReason(reason);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setStatus(LeaveRequest.LeaveStatus.PENDING);
        request.setRequestedAt(LocalDateTime.now());

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Send notification to teacher/admin
        notificationService.sendNotification(
            null,
            "New Leave Request",
            "A new leave request has been submitted by " + rollNo,
            "LEAVE_PENDING"
        );

        return convertToDTO(saved);
    }

    /**
     * Get leave requests for a student
     */
    public List<LeaveRequestDTO> getLeaveRequests(String rollNo) {
        List<LeaveRequest> requests = leaveRequestRepository.findByRollNo(rollNo);
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get pending leave requests (for approval)
     */
    public List<LeaveRequestDTO> getPendingLeaveRequests() {
        List<LeaveRequest> requests = leaveRequestRepository.findByStatus(LeaveRequest.LeaveStatus.PENDING);
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get all leave requests
     */
    public List<LeaveRequestDTO> getAllLeaveRequests() {
        List<LeaveRequest> requests = leaveRequestRepository.findAll();
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Approve a leave request
     */
    @Transactional
    public LeaveRequestDTO approveLeaveRequest(Long leaveId, String remarks) {
        LeaveRequest request = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (request.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not pending");
        }

        request.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        request.setApprovedAt(LocalDateTime.now());
        request.setRemarks(remarks);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Mark attendance as excused for the leave period
        attendanceMarkingService.markAsExcused(request.getRollNo(), request.getStartDate(), request.getEndDate());

        // Send notification to student
        notificationService.sendNotification(
            null,
            "Leave Request Approved",
            "Your leave request from " + request.getStartDate() + " to " + request.getEndDate() + " has been approved",
            "LEAVE_APPROVED"
        );

        return convertToDTO(saved);
    }

    /**
     * Reject a leave request
     */
    @Transactional
    public LeaveRequestDTO rejectLeaveRequest(Long leaveId, String reason) {
        LeaveRequest request = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (request.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not pending");
        }

        request.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        request.setApprovedAt(LocalDateTime.now());
        request.setRemarks(reason);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Send notification to student
        notificationService.sendNotification(
            null,
            "Leave Request Rejected",
            "Your leave request has been rejected. Reason: " + reason,
            "LEAVE_REJECTED"
        );

        return convertToDTO(saved);
    }

    /**
     * Get leave balance for a student
     */
    public int getLeaveBalance(String rollNo) {
        List<LeaveRequest> approved = leaveRequestRepository.findByRollNo(rollNo).stream()
            .filter(lr -> lr.getStatus() == LeaveRequest.LeaveStatus.APPROVED)
            .collect(Collectors.toList());

        int totalDaysUsed = 0;
        for (LeaveRequest leave : approved) {
            totalDaysUsed += (int) java.time.temporal.ChronoUnit.DAYS.between(
                leave.getStartDate(), leave.getEndDate()
            ) + 1;
        }

        // Assuming 10 days leave per semester
        return Math.max(0, 10 - totalDaysUsed);
    }

    /**
     * Check if student can apply for leave
     */
    public boolean canApplyForLeave(String rollNo) {
        return getLeaveBalance(rollNo) > 0;
    }

    /**
     * Get leave statistics for a student
     */
    public LeaveStatistics getLeaveStatistics(String rollNo) {
        List<LeaveRequest> requests = leaveRequestRepository.findByRollNo(rollNo);

        long pending = requests.stream()
            .filter(lr -> lr.getStatus() == LeaveRequest.LeaveStatus.PENDING)
            .count();

        long approved = requests.stream()
            .filter(lr -> lr.getStatus() == LeaveRequest.LeaveStatus.APPROVED)
            .count();

        long rejected = requests.stream()
            .filter(lr -> lr.getStatus() == LeaveRequest.LeaveStatus.REJECTED)
            .count();

        return new LeaveStatistics((int) pending, (int) approved, (int) rejected, getLeaveBalance(rollNo));
    }

    private LeaveRequestDTO convertToDTO(LeaveRequest request) {
        return new LeaveRequestDTO(
            request.getLeaveId(),
            request.getRollNo(),
            request.getReason(),
            request.getStartDate(),
            request.getEndDate(),
            request.getStatus().toString(),
            request.getRemarks(),
            request.getApprovedBy()
        );
    }

    /**
     * Inner class for leave statistics
     */
    public static class LeaveStatistics {
        public int pending;
        public int approved;
        public int rejected;
        public int balance;

        public LeaveStatistics(int pending, int approved, int rejected, int balance) {
            this.pending = pending;
            this.approved = approved;
            this.rejected = rejected;
            this.balance = balance;
        }
    }
}
