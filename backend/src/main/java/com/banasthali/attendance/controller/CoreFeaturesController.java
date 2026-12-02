package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/core")
@CrossOrigin(origins = "*")
public class CoreFeaturesController {

    @Autowired
    private AttendanceMarkingService attendanceMarkingService;

    @Autowired
    private LeaveWorkflowService leaveWorkflowService;

    @Autowired
    private UserApprovalService userApprovalService;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @Autowired
    private ReportGenerationService reportGenerationService;

    @Autowired
    private UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        String username = auth.getName();
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return user.getUserId();
    }

    // ==================== ATTENDANCE MARKING ENDPOINTS ====================

    @PostMapping("/attendance/mark")
    public ResponseEntity<Map<String, Object>> markAttendance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        String rollNo = (String) request.get("rollNo");
        Long subjectId = Long.parseLong(request.get("subjectId").toString());
        LocalDate date = LocalDate.parse((String) request.get("date"));
        String status = (String) request.get("status");
        String remarks = (String) request.get("remarks");
        Long teacherId = getUserId(auth);

        AttendanceDTO attendance = attendanceMarkingService.markAttendance(
            rollNo, subjectId, date, status, remarks, teacherId
        );

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Attendance marked successfully");
        response.put("attendance", attendance);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/attendance/bulk-mark")
    public ResponseEntity<Map<String, Object>> markBulkAttendance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        Long subjectId = Long.parseLong(request.get("subjectId").toString());
        LocalDate date = LocalDate.parse((String) request.get("date"));
        List<AttendanceDTO> records = (List<AttendanceDTO>) request.get("records");
        Long teacherId = getUserId(auth);

        int successCount = attendanceMarkingService.markBulkAttendance(subjectId, date, records, teacherId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Bulk attendance marked");
        response.put("totalRecords", records.size());
        response.put("successCount", successCount);
        response.put("failedCount", records.size() - successCount);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/attendance/statistics/{rollNo}")
    public ResponseEntity<Map<String, Object>> getAttendanceStatistics(@PathVariable String rollNo) {
        var stats = attendanceMarkingService.calculateStatistics(rollNo);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("statistics", stats);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/attendance/check-minimum/{rollNo}")
    public ResponseEntity<Map<String, Object>> checkMinimumAttendance(
            @PathVariable String rollNo,
            @RequestParam(defaultValue = "75") int minimumPercentage) {
        boolean meets = attendanceMarkingService.meetsMinimumAttendance(rollNo, minimumPercentage);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("meetsMinimum", meets);
        response.put("minimumRequired", minimumPercentage);
        return ResponseEntity.ok(response);
    }

    // ==================== LEAVE REQUEST ENDPOINTS ====================

    @PostMapping("/leave/submit")
    public ResponseEntity<Map<String, Object>> submitLeaveRequest(
            @RequestBody Map<String, Object> request) {
        String rollNo = (String) request.get("rollNo");
        String reason = (String) request.get("reason");
        LocalDate startDate = LocalDate.parse((String) request.get("startDate"));
        LocalDate endDate = LocalDate.parse((String) request.get("endDate"));

        LeaveRequestDTO leaveRequest = leaveWorkflowService.submitLeaveRequest(rollNo, reason, startDate, endDate);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request submitted successfully");
        response.put("leaveRequest", leaveRequest);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/leave/balance/{rollNo}")
    public ResponseEntity<Map<String, Object>> getLeaveBalance(@PathVariable String rollNo) {
        int balance = leaveWorkflowService.getLeaveBalance(rollNo);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("leaveBalance", balance);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/leave/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        leaveWorkflowService.approveLeaveRequest(id, request.get("remarks"));
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request approved successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/leave/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        leaveWorkflowService.rejectLeaveRequest(id, request.get("reason"));
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request rejected successfully");
        return ResponseEntity.ok(response);
    }

    // ==================== USER APPROVAL ENDPOINTS ====================

    @GetMapping("/approvals/pending")
    public ResponseEntity<Map<String, Object>> getPendingApprovals() {
        var users = userApprovalService.getPendingApprovals();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("pendingApprovals", users);
        response.put("count", users.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/approvals/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveUser(@PathVariable Long id) {
        userApprovalService.approveUser(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User approved successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/approvals/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        userApprovalService.rejectUser(id, request.get("reason"));
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User rejected successfully");
        return ResponseEntity.ok(response);
    }

    // ==================== REPORT ENDPOINTS ====================

    @GetMapping("/reports/class-attendance")
    public ResponseEntity<Map<String, Object>> generateClassAttendanceReport(
            @RequestParam Long subjectId,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {
        Map<String, Object> report = reportGenerationService.generateClassAttendanceReport(subjectId, startDate, endDate);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("report", report);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports/student-attendance")
    public ResponseEntity<Map<String, Object>> generateStudentAttendanceReport(
            @RequestParam String rollNo,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {
        Map<String, Object> report = reportGenerationService.generateStudentAttendanceReport(rollNo, startDate, endDate);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("report", report);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports/system-statistics")
    public ResponseEntity<Map<String, Object>> generateSystemStatisticsReport() {
        Map<String, Object> report = reportGenerationService.generateSystemStatisticsReport();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("report", report);
        return ResponseEntity.ok(response);
    }
}
