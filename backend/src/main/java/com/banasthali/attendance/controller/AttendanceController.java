package com.banasthali.attendance.controller;

import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Attendance;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.AttendanceRepository;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceService attendanceService;

    @GetMapping("/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getStudentAttendance(@PathVariable Long studentId) {
        Student student = studentRepository.findByUser_UserId(studentId).orElse(null);
        if (student == null) {
            return ResponseEntity.notFound().build();
        }
        List<Attendance> records = attendanceRepository.findByRollNo(student.getRollNo());
        long total = records.size();
        long present = records.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT).count();
        long absent = records.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.ABSENT).count();
        double percentage = total > 0 ? Math.round((present * 100.0 / total) * 10.0) / 10.0 : 0.0;

        Map<String, Object> response = new HashMap<>();
        response.put("totalClasses", total);
        response.put("present", present);
        response.put("absent", absent);
        response.put("percentage", percentage);
        response.put("status", percentage >= 75 ? "Good" : "Warning");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/schedule")
    public ResponseEntity<List<Map<String, Object>>> getSchedule(Authentication auth) {
        // Returns a generic weekly schedule - can be extended per student/subject
        List<Map<String, Object>> schedule = new ArrayList<>();
        String[] days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday"};
        String[] subjects = {"Mathematics", "Physics", "Chemistry", "English", "Computer Science"};
        String[] times = {"09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-01:00", "02:00-03:00"};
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
        List<Student> students = studentRepository.findAll();
        List<Map<String, Object>> leaderboard = new ArrayList<>();

        for (Student s : students) {
            List<Attendance> records = attendanceRepository.findByRollNo(s.getRollNo());
            long total = records.size();
            long present = records.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT).count();
            double pct = total > 0 ? Math.round((present * 100.0 / total) * 10.0) / 10.0 : 0.0;
            Map<String, Object> entry = new HashMap<>();
            entry.put("name", s.getName());
            entry.put("rollNo", s.getRollNo());
            entry.put("percentage", pct);
            entry.put("classes", total);
            leaderboard.add(entry);
        }

        leaderboard.sort((a, b) -> Double.compare((double) b.get("percentage"), (double) a.get("percentage")));
        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).put("rank", i + 1);
        }

        return ResponseEntity.ok(leaderboard.stream().limit(10).collect(Collectors.toList()));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<Map<String, Object>>> getNotifications(Authentication auth) {
        // Returns empty list - real notifications come from NotificationController
        return ResponseEntity.ok(new ArrayList<>());
    }

    @PostMapping("/mark")
    public ResponseEntity<Map<String, Object>> markAttendance(
            @RequestBody Map<String, Object> request,
            Authentication auth) {
        Map<String, Object> response = new HashMap<>();
        try {
            String rollNo = (String) request.get("rollNo");
            String status = (String) request.getOrDefault("status", "PRESENT");
            Long subjectId = request.get("subjectId") != null
                ? Long.parseLong(request.get("subjectId").toString()) : 1L;
            LocalDate date = request.get("date") != null
                ? LocalDate.parse((String) request.get("date")) : LocalDate.now();
            String subjectName = request.get("subjectName") != null
                ? (String) request.get("subjectName") : null;

            // Use AttendanceService which also updates student statistics
            attendanceService.markAttendance(rollNo, subjectId, date, status, subjectName, null);

            response.put("success", true);
            response.put("message", "Attendance marked successfully");
            response.put("rollNo", rollNo);
            response.put("status", status);
            response.put("date", date.toString());
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/students")
    public ResponseEntity<List<Map<String, Object>>> getStudents() {
        List<Student> students = studentRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Student s : students) {
            Map<String, Object> m = new HashMap<>();
            m.put("id", s.getRollNo());
            m.put("name", s.getName());
            m.put("email", s.getEmail());
            m.put("rollNo", s.getRollNo());
            m.put("attendance", s.getAttendancePercentage());
            m.put("status", s.getAttendancePercentage() != null && s.getAttendancePercentage().doubleValue() >= 75 ? "Good" : "Warning");
            result.add(m);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics() {
        List<Student> students = studentRepository.findAll();
        long totalStudents = students.size();
        LocalDate today = LocalDate.now();
        List<Attendance> todayRecords = attendanceRepository.findByAttendanceDate(today);
        long presentToday = todayRecords.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT).count();
        long absentToday = todayRecords.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.ABSENT).count();

        double avgAttendance = students.stream()
            .filter(s -> s.getAttendancePercentage() != null)
            .mapToDouble(s -> s.getAttendancePercentage().doubleValue())
            .average().orElse(0.0);

        long classesHeld = attendanceRepository.count() > 0
            ? attendanceRepository.findAll().stream()
                .map(Attendance::getAttendanceDate).distinct().count()
            : 0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", totalStudents);
        stats.put("presentToday", presentToday);
        stats.put("absentToday", absentToday);
        stats.put("averageAttendance", Math.round(avgAttendance * 10.0) / 10.0);
        stats.put("classesHeld", classesHeld);
        return ResponseEntity.ok(stats);
    }
}
