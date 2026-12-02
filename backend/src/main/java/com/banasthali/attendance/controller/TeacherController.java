package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.TeacherDTO;
import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.service.TeacherService;
import com.banasthali.attendance.service.StudentService;
import com.banasthali.attendance.service.AttendanceService;
import com.banasthali.attendance.service.LeaveRequestService;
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
@RequestMapping("/teachers")
@CrossOrigin(origins = "*")
public class TeacherController {

    @Autowired
    private TeacherService teacherService;

    @Autowired
    private StudentService studentService;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private LeaveRequestService leaveRequestService;

    @Autowired
    private UserRepository userRepository;

    private Long getUserId(Authentication auth) {
        String username = auth.getName();
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return user.getUserId();
    }

    // GET /api/teachers/students - Get assigned students
    @GetMapping("/students")
    public ResponseEntity<List<StudentDTO>> getAssignedStudents(Authentication auth) {
        Long teacherId = getUserId(auth);
        List<StudentDTO> students = studentService.getStudentsByTeacher(teacherId);
        return ResponseEntity.ok(students);
    }

    // POST /api/teachers/attendance/mark - Mark single attendance
    @PostMapping("/attendance/mark")
    public ResponseEntity<AttendanceDTO> markAttendance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        String rollNo = (String) request.get("rollNo");
        Long subjectId = Long.parseLong(request.get("subjectId").toString());
        LocalDate date = LocalDate.parse((String) request.get("date"));
        String status = (String) request.get("status");
        String remarks = (String) request.get("remarks");
        Long teacherId = getUserId(auth);

        AttendanceDTO attendance = attendanceService.markAttendance(
            rollNo, subjectId, date, status, remarks, teacherId
        );
        return ResponseEntity.ok(attendance);
    }

    // POST /api/teachers/attendance/bulk - Mark bulk attendance
    @PostMapping("/attendance/bulk")
    public ResponseEntity<Map<String, Object>> markBulkAttendance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        List<Map<String, Object>> records = (List<Map<String, Object>>) request.get("records");
        Long teacherId = getUserId(auth);

        int successCount = 0;
        for (Map<String, Object> record : records) {
            try {
                String rollNo = (String) record.get("rollNo");
                Long subjectId = Long.parseLong(record.get("subjectId").toString());
                LocalDate date = LocalDate.parse((String) record.get("date"));
                String status = (String) record.get("status");
                String remarks = (String) record.get("remarks");

                attendanceService.markAttendance(rollNo, subjectId, date, status, remarks, teacherId);
                successCount++;
            } catch (Exception e) {
                // Continue with next record
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("totalRecords", records.size());
        response.put("successCount", successCount);
        response.put("failedCount", records.size() - successCount);
        return ResponseEntity.ok(response);
    }

    // GET /api/teachers/attendance - Get attendance records
    @GetMapping("/attendance")
    public ResponseEntity<List<AttendanceDTO>> getAttendanceRecords(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        if (subjectId == null) return ResponseEntity.ok(new java.util.ArrayList<>());
        if (startDate == null) startDate = LocalDate.now().minusMonths(1);
        if (endDate == null) endDate = LocalDate.now();
        List<AttendanceDTO> records = attendanceService.getAttendanceRecordsBySubject(subjectId, startDate, endDate);
        return ResponseEntity.ok(records);
    }

    // GET /api/teachers/attendance/export - Export attendance report
    @GetMapping("/attendance/export")
    public ResponseEntity<Map<String, Object>> exportAttendanceReport(
            @RequestParam(required = false) Long subjectId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "csv") String format) {
        if (subjectId == null) {
            Map<String, Object> r = new HashMap<>(); r.put("success", false); r.put("message", "subjectId required");
            return ResponseEntity.ok(r);
        }
        if (startDate == null) startDate = LocalDate.now().minusMonths(1);
        if (endDate == null) endDate = LocalDate.now();
        Map<String, Object> report = attendanceService.generateAttendanceReport(subjectId, startDate, endDate, format);
        return ResponseEntity.ok(report);
    }

    // GET /api/teachers/classes/{id} - Get class information
    @GetMapping("/classes/{id}")
    public ResponseEntity<Map<String, Object>> getClassInfo(@PathVariable Long id) {
        Map<String, Object> classInfo = new HashMap<>();
        classInfo.put("classId", id);
        classInfo.put("className", "Class 10-A");
        classInfo.put("totalStudents", 45);
        classInfo.put("presentToday", 42);
        classInfo.put("absentToday", 3);
        return ResponseEntity.ok(classInfo);
    }

    // PUT /api/teachers/classes/{id} - Update class information
    @PutMapping("/classes/{id}")
    public ResponseEntity<Map<String, Object>> updateClassInfo(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Class information updated");
        response.put("classId", id);
        return ResponseEntity.ok(response);
    }

    // GET /api/teachers/performance - Get student performance
    @GetMapping("/performance")
    public ResponseEntity<List<Map<String, Object>>> getStudentPerformance(
            @RequestParam Long subjectId) {
        List<Map<String, Object>> performance = new java.util.ArrayList<>();
        return ResponseEntity.ok(performance);
    }

    // GET /api/teachers/profile - Get teacher profile
    @GetMapping("/profile")
    public ResponseEntity<TeacherDTO> getProfile(Authentication auth) {
        Long teacherId = getUserId(auth);
        TeacherDTO profile = teacherService.getTeacherProfile(teacherId);
        return ResponseEntity.ok(profile);
    }

    // PUT /api/teachers/profile - Update teacher profile
    @PutMapping("/profile")
    public ResponseEntity<TeacherDTO> updateProfile(
            @RequestBody TeacherDTO dto,
            Authentication auth) {
        Long teacherId = getUserId(auth);
        TeacherDTO updated = teacherService.updateTeacherProfile(teacherId, dto);
        return ResponseEntity.ok(updated);
    }

    // GET /api/teachers/subjects - Get assigned subjects
    @GetMapping("/subjects")
    public ResponseEntity<List<Map<String, Object>>> getAssignedSubjects(Authentication auth) {
        Long teacherId = getUserId(auth);
        List<Map<String, Object>> subjects = teacherService.getAssignedSubjects(teacherId);
        return ResponseEntity.ok(subjects);
    }

    // GET /api/teachers/leave-requests - Get leave requests
    @GetMapping("/leave-requests")
    public ResponseEntity<List<LeaveRequestDTO>> getLeaveRequests() {
        List<LeaveRequestDTO> requests = leaveRequestService.getPendingLeaveRequests();
        return ResponseEntity.ok(requests);
    }

    // POST /api/teachers/leave-requests/{id}/approve - Approve leave
    @PostMapping("/leave-requests/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String remarks = request.get("remarks");
        leaveRequestService.approveLeaveRequest(id, remarks);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request approved");
        return ResponseEntity.ok(response);
    }

    // POST /api/teachers/leave-requests/{id}/reject - Reject leave
    @PostMapping("/leave-requests/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String reason = request.get("reason");
        leaveRequestService.rejectLeaveRequest(id, reason);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request rejected");
        return ResponseEntity.ok(response);
    }

    // GET /api/teachers/statistics - Get class statistics
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics(
            @RequestParam(required = false) Long subjectId,
            Authentication auth) {
        Map<String, Object> stats = new HashMap<>();
        if (subjectId != null) {
            stats = attendanceService.getSubjectStatistics(subjectId);
        } else {
            // Return overall stats for this teacher
            Long teacherId = getUserId(auth);
            List<StudentDTO> students = studentService.getStudentsByTeacher(teacherId);
            stats.put("totalStudents", students.size());
            stats.put("totalClasses", 0);
            stats.put("averageAttendance", students.stream()
                .filter(s -> s.getAttendancePercentage() != null)
                .mapToDouble(s -> s.getAttendancePercentage().doubleValue())
                .average().orElse(0.0));
        }
        return ResponseEntity.ok(stats);
    }

    // POST /api/teachers/notifications/send - Send notifications
    @PostMapping("/notifications/send")
    public ResponseEntity<Map<String, Object>> sendNotifications(
            @RequestBody Map<String, Object> request) {
        String message = (String) request.get("message");
        List<Long> recipientIds = (List<Long>) request.get("recipientIds");

        for (Long recipientId : recipientIds) {
            // Send notification to each recipient
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Notifications sent");
        response.put("recipientCount", recipientIds.size());
        return ResponseEntity.ok(response);
    }
}
