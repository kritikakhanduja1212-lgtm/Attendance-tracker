package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.dto.NotificationDTO;
import com.banasthali.attendance.service.StudentService;
import com.banasthali.attendance.service.AttendanceService;
import com.banasthali.attendance.service.QRCodeService;
import com.banasthali.attendance.service.LeaveRequestService;
import com.banasthali.attendance.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:8000")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private QRCodeService qrCodeService;

    @Autowired
    private LeaveRequestService leaveRequestService;

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/profile")
    public ResponseEntity<StudentDTO> getProfile(Authentication auth) {
        Long userId = Long.parseLong(auth.getName());
        StudentDTO profile = studentService.getStudentProfile(userId);
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/attendance")
    public ResponseEntity<List<AttendanceDTO>> getAttendanceRecords(
            @RequestParam String rollNo,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {
        List<AttendanceDTO> records = attendanceService.getAttendanceRecords(rollNo, startDate, endDate);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/attendance/statistics")
    public ResponseEntity<AttendanceStatisticsDTO> getAttendanceStatistics(
            @RequestParam String rollNo) {
        AttendanceStatisticsDTO stats = attendanceService.getStatistics(rollNo);
        return ResponseEntity.ok(stats);
    }

    @PostMapping("/attendance/qr-scan")
    public ResponseEntity<Map<String, Object>> scanQRCode(
            @RequestBody Map<String, String> request,
            Authentication auth) {
        String qrCode = request.get("qrCode");
        String rollNo = request.get("rollNo");

        if (!qrCodeService.validateQRCode(qrCode)) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid or expired QR code");
            return ResponseEntity.badRequest().body(response);
        }

        qrCodeService.incrementScanCount(qrCode);

        // Mark attendance
        AttendanceDTO attendance = attendanceService.markAttendance(
            rollNo,
            1L, // Default subject ID
            LocalDate.now(),
            "PRESENT",
            "Marked via QR scan",
            Long.parseLong(auth.getName())
        );

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Attendance marked successfully");
        response.put("attendance", attendance);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/leave-request")
    public ResponseEntity<LeaveRequestDTO> submitLeaveRequest(
            @RequestBody Map<String, Object> request) {
        String rollNo = (String) request.get("rollNo");
        String reason = (String) request.get("reason");
        LocalDate startDate = LocalDate.parse((String) request.get("startDate"));
        LocalDate endDate = LocalDate.parse((String) request.get("endDate"));

        LeaveRequestDTO leaveRequest = leaveRequestService.submitLeaveRequest(rollNo, reason, startDate, endDate);
        return ResponseEntity.ok(leaveRequest);
    }

    @GetMapping("/leave-requests")
    public ResponseEntity<List<LeaveRequestDTO>> getLeaveRequests(
            @RequestParam String rollNo) {
        List<LeaveRequestDTO> requests = leaveRequestService.getLeaveRequests(rollNo);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<NotificationDTO>> getNotifications(Authentication auth) {
        Long userId = Long.parseLong(auth.getName());
        // Get notifications for the user
        List<NotificationDTO> notifications = new java.util.ArrayList<>();
        return ResponseEntity.ok(notifications);
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<Void> markNotificationAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentDTO> updateProfile(
            @RequestBody StudentDTO dto,
            Authentication auth) {
        Long userId = Long.parseLong(auth.getName());
        StudentDTO student = studentService.getStudentProfile(userId);
        StudentDTO updated = studentService.updateStudentProfile(student.getRollNo(), dto);
        return ResponseEntity.ok(updated);
    }
}
