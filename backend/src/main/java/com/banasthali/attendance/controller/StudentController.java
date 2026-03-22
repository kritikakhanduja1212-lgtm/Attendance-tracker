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
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/students")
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

    @Autowired
    private UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        String username = auth.getName();
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return user.getUserId();
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentDTO> getProfile(Authentication auth) {
        Long userId = getUserId(auth);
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
            getUserId(auth)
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
        Long userId = getUserId(auth);
        List<NotificationDTO> notifications = new java.util.ArrayList<>();
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/schedule")
    public ResponseEntity<List<java.util.Map<String, Object>>> getSchedule(Authentication auth) {
        List<java.util.Map<String, Object>> schedule = new java.util.ArrayList<>();
        String[] days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday"};
        String[] subjects = {"Mathematics", "Physics", "Chemistry", "English", "Computer Science"};
        String[] times = {"09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-01:00", "02:00-03:00"};
        for (int i = 0; i < 5; i++) {
            java.util.Map<String, Object> slot = new java.util.HashMap<>();
            slot.put("day", days[i]);
            slot.put("subject", subjects[i]);
            slot.put("time", times[i]);
            slot.put("room", "Room " + (101 + i));
            schedule.add(slot);
        }
        return ResponseEntity.ok(schedule);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<java.util.Map<String, Object>>> getLeaderboard() {
        return ResponseEntity.ok(studentService.getLeaderboard());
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
        Long userId = getUserId(auth);
        StudentDTO student = studentService.getStudentProfile(userId);
        StudentDTO updated = studentService.updateStudentProfile(student.getRollNo(), dto);
        return ResponseEntity.ok(updated);
    }
}
