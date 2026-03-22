package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.model.LeaveRequest;
import com.banasthali.attendance.repository.LeaveRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveRequestService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public LeaveRequestDTO submitLeaveRequest(String rollNo, String reason, LocalDate startDate, LocalDate endDate) {
        LeaveRequest request = new LeaveRequest();
        request.setRollNo(rollNo);
        request.setReason(reason);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setStatus(LeaveRequest.LeaveStatus.PENDING);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Send notification
        notificationService.sendNotification(
            null,
            "New leave request from " + rollNo,
            "A new leave request has been submitted",
            "LEAVE_PENDING"
        );

        return convertToDTO(saved);
    }

    public List<LeaveRequestDTO> getLeaveRequests(String rollNo) {
        List<LeaveRequest> requests = leaveRequestRepository.findByRollNo(rollNo);
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getPendingLeaveRequests() {
        List<LeaveRequest> requests = leaveRequestRepository.findByStatus(LeaveRequest.LeaveStatus.PENDING);
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getAllLeaveRequests() {
        List<LeaveRequest> requests = leaveRequestRepository.findAll();
        return requests.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestDTO approveLeaveRequest(Long leaveId, String remarks) {
        LeaveRequest request = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));

        request.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        request.setApprovedAt(LocalDateTime.now());
        request.setRemarks(remarks);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Send notification
        notificationService.sendNotification(
            null,
            "Leave request approved",
            "Your leave request has been approved",
            "LEAVE_APPROVED"
        );

        return convertToDTO(saved);
    }

    @Transactional
    public LeaveRequestDTO rejectLeaveRequest(Long leaveId, String reason) {
        LeaveRequest request = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new RuntimeException("Leave request not found"));

        request.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        request.setApprovedAt(LocalDateTime.now());
        request.setRemarks(reason);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Send notification
        notificationService.sendNotification(
            null,
            "Leave request rejected",
            "Your leave request has been rejected: " + reason,
            "LEAVE_REJECTED"
        );

        return convertToDTO(saved);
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
}
