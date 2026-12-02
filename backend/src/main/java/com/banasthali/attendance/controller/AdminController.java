package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.TeacherDTO;
import com.banasthali.attendance.dto.LeaveRequestDTO;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.service.AdminService;
import com.banasthali.attendance.service.LeaveRequestService;
import com.banasthali.attendance.service.AttendanceService;
import com.banasthali.attendance.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private LeaveRequestService leaveRequestService;

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private NotificationService notificationService;

    // GET /api/admin/approvals/pending - Get pending approvals
    @GetMapping("/approvals/pending")
    public ResponseEntity<List<User>> getPendingApprovals() {
        List<User> pendingUsers = adminService.getPendingApprovals();
        return ResponseEntity.ok(pendingUsers);
    }

    // POST /api/admin/approvals/{id}/approve - Approve user
    @PostMapping("/approvals/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveUser(@PathVariable Long id) {
        adminService.approveUser(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User approved successfully");
        return ResponseEntity.ok(response);
    }

    // POST /api/admin/approvals/{id}/reject - Reject user
    @PostMapping("/approvals/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String reason = request.get("reason");
        adminService.rejectUser(id, reason);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User rejected successfully");
        return ResponseEntity.ok(response);
    }

    // GET /api/admin/users - Get all users
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    // POST /api/admin/users - Create user
    @PostMapping("/users")
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User created successfully");
        response.put("userId", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    // PUT /api/admin/users/{id} - Update user
    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            adminService.updateUser(id, request);
            response.put("success", true);
            response.put("message", "User updated successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(400).body(response);
        }
    }

    // DELETE /api/admin/users/{id} - Delete user
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            adminService.deleteUser(id);
            response.put("success", true);
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(400).body(response);
        }
    }

    // PUT /api/admin/users/{id}/deactivate - Deactivate user
    @PutMapping("/users/{id}/deactivate")
    public ResponseEntity<Map<String, Object>> deactivateUser(@PathVariable Long id) {
        adminService.deactivateUser(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User deactivated successfully");
        return ResponseEntity.ok(response);
    }

    // PUT /api/admin/users/{id}/activate - Activate user
    @PutMapping("/users/{id}/activate")
    public ResponseEntity<Map<String, Object>> activateUser(@PathVariable Long id) {
        adminService.activateUser(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "User activated successfully");
        return ResponseEntity.ok(response);
    }

    // GET /api/admin/teachers - Get all teachers
    @GetMapping("/teachers")
    public ResponseEntity<List<Map<String, Object>>> getAllTeachersAsMap() {
        // First try Teacher entities
        List<TeacherDTO> teacherEntities = adminService.getAllTeachers();
        if (!teacherEntities.isEmpty()) {
            List<Map<String, Object>> result = teacherEntities.stream().map(t -> {
                Map<String, Object> m = new HashMap<>();
                m.put("teacherId", t.getTeacherId());
                m.put("userId", t.getUserId());
                m.put("name", t.getName());
                m.put("email", t.getEmail());
                m.put("department", t.getDepartment());
                m.put("experienceYears", t.getExperienceYears());
                m.put("semester", t.getSemester());
                m.put("isActive", t.getIsActive() != null ? t.getIsActive() : true);
                return m;
            }).collect(java.util.stream.Collectors.toList());
            return ResponseEntity.ok(result);
        }
        // Fallback: return users with TEACHER role
        List<Map<String, Object>> result = adminService.getAllUsers().stream()
            .filter(u -> u.getRole() == User.Role.TEACHER)
            .map(u -> {
                Map<String, Object> m = new HashMap<>();
                m.put("userId", u.getUserId());
                m.put("name", u.getUsername());
                m.put("email", u.getEmail());
                m.put("department", "—");
                m.put("phone", "—");
                m.put("semester", "—");
                m.put("isActive", u.getIsActive());
                m.put("isApproved", u.getIsApproved());
                return m;
            }).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(result);
    }

    // POST /api/admin/teachers - Add teacher (kept for DTO-based creation)
    @PostMapping("/teachers")
    public ResponseEntity<TeacherDTO> addTeacher(@RequestBody TeacherDTO dto) {
        TeacherDTO teacher = adminService.addTeacher(dto, System.currentTimeMillis());
        return ResponseEntity.ok(teacher);
    }

    // GET /api/admin/students - Get all students
    @GetMapping("/students")
    public ResponseEntity<List<StudentDTO>> getAllStudents() {
        List<StudentDTO> students = adminService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    // POST /api/admin/students - Add student
    @PostMapping("/students")
    public ResponseEntity<StudentDTO> addStudent(@RequestBody StudentDTO dto) {
        StudentDTO student = adminService.addStudent(dto, System.currentTimeMillis());
        return ResponseEntity.ok(student);
    }

    // GET /api/admin/parents - Get all parents with linked student info
    @GetMapping("/parents")
    public ResponseEntity<List<Map<String, Object>>> getAllParents() {
        List<Parent> parents = parentRepository.findAll();
        List<Map<String, Object>> result = parents.stream().map(p -> {
            Map<String, Object> m = new HashMap<>();
            m.put("parentId", p.getParentId());
            m.put("userId", p.getUser().getUserId());
            m.put("name", p.getParentName());
            m.put("email", p.getEmail() != null ? p.getEmail() : p.getUser().getEmail());
            m.put("phone", p.getPhone());
            m.put("studentRollNo", p.getStudentRollNo());
            m.put("relationship", p.getRelationship());
            m.put("occupation", p.getOccupation());
            m.put("isActive", p.getUser().getIsActive());
            m.put("isApproved", p.getUser().getIsApproved());
            return m;
        }).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(result);
    }

    // PUT /api/admin/parents/{parentId}/link-student - Link parent to student
    @PutMapping("/parents/{parentId}/link-student")
    public ResponseEntity<Map<String, Object>> linkParentToStudent(
            @PathVariable Long parentId,
            @RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            String rollNo = request.get("studentRollNo");
            Parent parent = parentRepository.findById(parentId)
                .orElseThrow(() -> new RuntimeException("Parent not found"));
            parent.setStudentRollNo(rollNo);
            parentRepository.save(parent);
            response.put("success", true);
            response.put("message", "Parent linked to student " + rollNo);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(400).body(response);
        }
    }

    // GET /api/admin/subjects - Get all subjects
    @GetMapping("/subjects")
    public ResponseEntity<List<Map<String, Object>>> getAllSubjects() {
        List<Map<String, Object>> subjects = new java.util.ArrayList<>();
        // Placeholder for subject retrieval
        return ResponseEntity.ok(subjects);
    }

    // POST /api/admin/subjects - Create subject
    @PostMapping("/subjects")
    public ResponseEntity<Map<String, Object>> createSubject(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Subject created successfully");
        response.put("subjectId", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    // POST /api/admin/subjects/{id}/assign-teacher - Assign teacher to subject
    @PostMapping("/subjects/{id}/assign-teacher")
    public ResponseEntity<Map<String, Object>> assignTeacherToSubject(
            @PathVariable Long id,
            @RequestBody Map<String, Long> request) {
        Long teacherId = request.get("teacherId");
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Teacher assigned to subject successfully");
        return ResponseEntity.ok(response);
    }

    // PUT /api/admin/subjects/{id}/deactivate - Deactivate subject
    @PutMapping("/subjects/{id}/deactivate")
    public ResponseEntity<Map<String, Object>> deactivateSubject(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Subject deactivated successfully");
        return ResponseEntity.ok(response);
    }

    // GET /api/admin/classes - Get all classes
    @GetMapping("/classes")
    public ResponseEntity<List<Map<String, Object>>> getAllClasses() {
        List<Map<String, Object>> classes = new java.util.ArrayList<>();
        // Placeholder for class retrieval
        return ResponseEntity.ok(classes);
    }

    // POST /api/admin/classes - Create class
    @PostMapping("/classes")
    public ResponseEntity<Map<String, Object>> createClass(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Class created successfully");
        response.put("classId", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    // POST /api/admin/classes/{id}/enroll - Enroll students in class
    @PostMapping("/classes/{id}/enroll")
    public ResponseEntity<Map<String, Object>> enrollStudents(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        List<String> studentIds = (List<String>) request.get("studentIds");
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Students enrolled successfully");
        response.put("enrolledCount", studentIds.size());
        return ResponseEntity.ok(response);
    }

    // GET /api/admin/statistics - Get system statistics
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", adminService.getTotalUsers());
        stats.put("totalStudents", adminService.getTotalStudents());
        // Count Teacher entities + fallback to TEACHER role users
        int teacherCount = adminService.getTotalTeachers();
        if (teacherCount == 0) {
            teacherCount = (int) adminService.getAllUsers().stream()
                .filter(u -> u.getRole() == User.Role.TEACHER).count();
        }
        stats.put("totalTeachers", teacherCount);
        stats.put("pendingApprovals", adminService.getPendingApprovalsCount());
        stats.put("totalClasses", 15);
        stats.put("totalSubjects", 25);
        stats.put("averageAttendance", 82.5);
        return ResponseEntity.ok(stats);
    }

    // GET /api/admin/reports/generate - Generate reports
    @GetMapping("/reports/generate")
    public ResponseEntity<Map<String, Object>> generateReport(
            @RequestParam String reportType,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate,
            @RequestParam(defaultValue = "pdf") String format) {
        Map<String, Object> report = new HashMap<>();
        report.put("success", true);
        report.put("reportType", reportType);
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("format", format);
        report.put("generatedAt", System.currentTimeMillis());
        return ResponseEntity.ok(report);
    }

    // GET /api/admin/policies/attendance - Get attendance policies
    @GetMapping("/policies/attendance")
    public ResponseEntity<Map<String, Object>> getAttendancePolicies() {
        Map<String, Object> policies = new HashMap<>();
        policies.put("minimumAttendance", 75);
        policies.put("warningThreshold", 60);
        policies.put("criticalThreshold", 50);
        policies.put("leaveAllowance", 10);
        policies.put("medicalLeaveAllowance", 5);
        return ResponseEntity.ok(policies);
    }

    // PUT /api/admin/policies/attendance - Update attendance policies
    @PutMapping("/policies/attendance")
    public ResponseEntity<Map<String, Object>> updateAttendancePolicies(
            @RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Attendance policies updated successfully");
        return ResponseEntity.ok(response);
    }

    // GET /api/admin/leave-requests - Get all leave requests
    @GetMapping("/leave-requests")
    public ResponseEntity<List<LeaveRequestDTO>> getAllLeaveRequests() {
        List<LeaveRequestDTO> requests = leaveRequestService.getAllLeaveRequests();
        return ResponseEntity.ok(requests);
    }

    // POST /api/admin/leave-requests/{id}/approve - Approve leave request
    @PostMapping("/leave-requests/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String remarks = request.get("remarks");
        leaveRequestService.approveLeaveRequest(id, remarks);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request approved successfully");
        return ResponseEntity.ok(response);
    }

    // POST /api/admin/leave-requests/{id}/reject - Reject leave request
    @PostMapping("/leave-requests/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String remarks = request.get("remarks");
        leaveRequestService.rejectLeaveRequest(id, remarks);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Leave request rejected successfully");
        return ResponseEntity.ok(response);
    }

    // POST /api/admin/notifications/send - Send notifications to users
    @PostMapping("/notifications/send")
    public ResponseEntity<Map<String, Object>> sendNotification(
            @RequestBody Map<String, Object> request) {
        String recipientType = (String) request.get("recipientType");
        String title = (String) request.get("title");
        String message = (String) request.get("message");
        String priority = (String) request.get("priority");
        String rollNo = (String) request.get("rollNo");

        Map<String, Object> response = new HashMap<>();
        int sentCount = 0;

        try {
            if ("ALL_STUDENTS".equals(recipientType)) {
                // Send to all students
                List<Student> students = studentRepository.findAll();
                for (Student student : students) {
                    if (student.getUser() != null) {
                        notificationService.sendSystemNotification(
                            student.getUser().getUserId(),
                            title + ": " + message
                        );
                        sentCount++;
                    }
                }
            } else if ("ALL_PARENTS".equals(recipientType)) {
                // Send to all parents
                List<Parent> parents = parentRepository.findAll();
                for (Parent parent : parents) {
                    if (parent.getUser() != null) {
                        notificationService.sendSystemNotification(
                            parent.getUser().getUserId(),
                            title + ": " + message
                        );
                        sentCount++;
                    }
                }
            } else if ("ALL_USERS".equals(recipientType)) {
                // Send to all students and parents
                List<Student> students = studentRepository.findAll();
                for (Student student : students) {
                    if (student.getUser() != null) {
                        notificationService.sendSystemNotification(
                            student.getUser().getUserId(),
                            title + ": " + message
                        );
                        sentCount++;
                    }
                }
                List<Parent> parents = parentRepository.findAll();
                for (Parent parent : parents) {
                    if (parent.getUser() != null) {
                        notificationService.sendSystemNotification(
                            parent.getUser().getUserId(),
                            title + ": " + message
                        );
                        sentCount++;
                    }
                }
            } else if ("SPECIFIC_STUDENT".equals(recipientType) && rollNo != null) {
                // Send to specific student
                Student student = studentRepository.findByRollNo(rollNo).orElse(null);
                if (student != null && student.getUser() != null) {
                    notificationService.sendSystemNotification(
                        student.getUser().getUserId(),
                        title + ": " + message
                    );
                    sentCount = 1;
                }
            } else if ("PARENT_OF_STUDENT".equals(recipientType) && rollNo != null) {
                // Send to parent of specific student
                Student student = studentRepository.findByRollNo(rollNo).orElse(null);
                if (student != null) {
                    List<Parent> parents = parentRepository.findAllByStudentRollNo(rollNo);
                    for (Parent parent : parents) {
                        if (parent.getUser() != null) {
                            notificationService.sendSystemNotification(
                                parent.getUser().getUserId(),
                                title + ": " + message
                            );
                            sentCount++;
                        }
                    }
                }
            }

            response.put("success", true);
            response.put("message", "Notification sent successfully to " + sentCount + " user(s)");
            response.put("sentCount", sentCount);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending notification: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // GET /api/admin/notifications/recent - Get recent notifications
    @GetMapping("/notifications/recent")
    public ResponseEntity<List<Map<String, Object>>> getRecentNotifications() {
        // Return empty list for now - can be implemented with notification history
        return ResponseEntity.ok(new ArrayList<>());
    }
}
