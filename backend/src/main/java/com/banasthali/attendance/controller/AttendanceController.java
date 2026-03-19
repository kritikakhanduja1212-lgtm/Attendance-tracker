package com.banasthali.attendance.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @GetMapping("/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getStudentAttendance(@PathVariable Long studentId) {
        Map<String, Object> response = new HashMap<>();
        response.put("totalClasses", 45);
        response.put("present", 42);
        response.put("absent", 3);
        response.put("percentage", 93.3);
        response.put("status", "Good");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/schedule")
    public ResponseEntity<List<Map<String, Object>>> getSchedule() {
        List<Map<String, Object>> schedule = new ArrayList<>();
        
        String[] days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday"};
        String[] subjects = {"Mathematics", "Physics", "Chemistry", "English", "History"};
        String[] times = {"09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-01:00", "01:00-02:00"};
        
        for (int i = 0; i < 5; i++) {
            Map<String, Object> slot = new HashMap<>();
            slot.put("day", days[i]);
            slot.put("subject", subjects[i]);
            slot.put("time", times[i]);
            slot.put("room", "Room " + (101 + i));
            schedule.add(slot);
        }
        
        return ResponseEntity.ok(schedule);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<Map<String, Object>>> getLeaderboard() {
        List<Map<String, Object>> leaderboard = new ArrayList<>();
        
        String[] names = {"Arjun Singh", "Priya Sharma", "Rahul Kumar", "Neha Patel", "Vikram Desai"};
        int[] percentages = {98, 96, 94, 92, 90};
        
        for (int i = 0; i < 5; i++) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("rank", i + 1);
            entry.put("name", names[i]);
            entry.put("percentage", percentages[i]);
            entry.put("classes", 45);
            leaderboard.add(entry);
        }
        
        return ResponseEntity.ok(leaderboard);
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<Map<String, Object>>> getNotifications() {
        List<Map<String, Object>> notifications = new ArrayList<>();
        
        Map<String, Object> notif1 = new HashMap<>();
        notif1.put("id", 1);
        notif1.put("message", "You were marked present in Mathematics class");
        notif1.put("timestamp", "2 hours ago");
        notif1.put("type", "attendance");
        notifications.add(notif1);
        
        Map<String, Object> notif2 = new HashMap<>();
        notif2.put("id", 2);
        notif2.put("message", "Your attendance is below 75% threshold");
        notif2.put("timestamp", "1 day ago");
        notif2.put("type", "warning");
        notifications.add(notif2);
        
        Map<String, Object> notif3 = new HashMap<>();
        notif3.put("id", 3);
        notif3.put("message", "Class schedule updated for next week");
        notif3.put("timestamp", "3 days ago");
        notif3.put("type", "info");
        notifications.add(notif3);
        
        return ResponseEntity.ok(notifications);
    }

    @PostMapping("/mark")
    public ResponseEntity<Map<String, Object>> markAttendance(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Attendance marked successfully");
        response.put("timestamp", new Date());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/students")
    public ResponseEntity<List<Map<String, Object>>> getStudents() {
        List<Map<String, Object>> students = new ArrayList<>();
        
        String[] names = {"Arjun Singh", "Priya Sharma", "Rahul Kumar", "Neha Patel", "Vikram Desai"};
        String[] emails = {"arjun@example.com", "priya@example.com", "rahul@example.com", "neha@example.com", "vikram@example.com"};
        int[] attendance = {98, 96, 94, 92, 90};
        
        for (int i = 0; i < 5; i++) {
            Map<String, Object> student = new HashMap<>();
            student.put("id", i + 1);
            student.put("name", names[i]);
            student.put("email", emails[i]);
            student.put("attendance", attendance[i]);
            student.put("status", attendance[i] >= 75 ? "Good" : "Warning");
            students.add(student);
        }
        
        return ResponseEntity.ok(students);
    }

    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", 150);
        stats.put("presentToday", 142);
        stats.put("absentToday", 8);
        stats.put("averageAttendance", 92.5);
        stats.put("classesHeld", 45);
        return ResponseEntity.ok(stats);
    }
}
