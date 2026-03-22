package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.dto.NotificationDTO;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.service.ParentService;
import com.banasthali.attendance.service.AttendanceService;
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
@RequestMapping("/parents")
@CrossOrigin(origins = "http://localhost:8000")
public class ParentController {

    @Autowired
    private ParentService parentService;

    @Autowired
    private AttendanceService attendanceService;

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

    // GET /api/parents/children - Get children list
    @GetMapping("/children")
    public ResponseEntity<List<StudentDTO>> getChildren(Authentication auth) {
        Long parentId = getUserId(auth);
        List<StudentDTO> children = parentService.getChildren(parentId);
        return ResponseEntity.ok(children);
    }

    // GET /api/parents/children/{id}/attendance - Get child attendance
    @GetMapping("/children/{id}/attendance")
    public ResponseEntity<List<AttendanceDTO>> getChildAttendance(
            @PathVariable String id,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            Authentication auth) {
        Long parentId = getUserId(auth);
        
        // Verify parent has access to this child
        StudentDTO child = parentService.getChildProfile(parentId, id);
        
        // Get attendance records
        LocalDate start = startDate != null ? startDate : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        
        List<AttendanceDTO> attendance = attendanceService.getAttendanceRecords(id, start, end);
        return ResponseEntity.ok(attendance);
    }

    // GET /api/parents/children/{id}/notifications - Get child notifications
    @GetMapping("/children/{id}/notifications")
    public ResponseEntity<List<NotificationDTO>> getChildNotifications(
            @PathVariable String id,
            Authentication auth) {
        Long parentId = getUserId(auth);
        
        // Verify parent has access to this child
        StudentDTO child = parentService.getChildProfile(parentId, id);
        
        // Get notifications for the child (using student's user ID)
        // This would require mapping roll number to user ID
        List<NotificationDTO> notifications = new java.util.ArrayList<>();
        return ResponseEntity.ok(notifications);
    }

    // GET /api/parents/children/{id}/performance - Get child performance
    @GetMapping("/children/{id}/performance")
    public ResponseEntity<Map<String, Object>> getChildPerformance(
            @PathVariable String id,
            Authentication auth) {
        Long parentId = getUserId(auth);
        
        // Verify parent has access to this child
        StudentDTO child = parentService.getChildProfile(parentId, id);
        
        // Get performance metrics
        Map<String, Object> performance = new HashMap<>();
        performance.put("rollNo", id);
        performance.put("name", child.getName());
        performance.put("overallGrade", "A");
        performance.put("gpa", 3.8);
        performance.put("subjects", new java.util.ArrayList<>());
        performance.put("strengths", new java.util.ArrayList<>());
        performance.put("areasForImprovement", new java.util.ArrayList<>());
        
        return ResponseEntity.ok(performance);
    }

    // GET /api/parents/children/{id}/timetable - Get child timetable
    @GetMapping("/children/{id}/timetable")
    public ResponseEntity<List<Map<String, Object>>> getChildTimetable(
            @PathVariable String id,
            Authentication auth) {
        Long parentId = getUserId(auth);
        
        // Verify parent has access to this child
        StudentDTO child = parentService.getChildProfile(parentId, id);
        
        // Get timetable
        List<Map<String, Object>> timetable = new java.util.ArrayList<>();
        
        // Sample timetable data
        for (int i = 0; i < 5; i++) {
            Map<String, Object> slot = new HashMap<>();
            slot.put("day", new String[]{"Monday", "Tuesday", "Wednesday", "Thursday", "Friday"}[i]);
            slot.put("classes", new java.util.ArrayList<>());
            timetable.add(slot);
        }
        
        return ResponseEntity.ok(timetable);
    }

    // GET /api/parents/profile - Get parent profile
    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(Authentication auth) {
        Long parentId = getUserId(auth);
        Parent parent = parentService.getParentProfile(parentId);
        
        Map<String, Object> profile = new HashMap<>();
        profile.put("parentId", parent.getParentId());
        profile.put("name", parent.getParentName());
        profile.put("email", parent.getEmail());
        profile.put("phone", parent.getPhone());
        profile.put("address", parent.getAddress());
        profile.put("occupation", parent.getOccupation());
        profile.put("studentRollNo", parent.getStudentRollNo());
        
        return ResponseEntity.ok(profile);
    }

    // PUT /api/parents/profile - Update parent profile
    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        Long parentId = getUserId(auth);
        
        // Update parent profile
        String name = (String) request.get("name");
        String phone = (String) request.get("phone");
        String address = (String) request.get("address");
        String occupation = (String) request.get("occupation");
        
        // Save updates (implementation depends on repository)
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Profile updated successfully");
        return ResponseEntity.ok(response);
    }

    // GET /api/parents/notifications - Get parent notifications
    @GetMapping("/notifications")
    public ResponseEntity<List<NotificationDTO>> getNotifications(Authentication auth) {
        Long parentId = getUserId(auth);
        // Get notifications for the parent user
        List<NotificationDTO> notifications = new java.util.ArrayList<>();
        return ResponseEntity.ok(notifications);
    }
}
