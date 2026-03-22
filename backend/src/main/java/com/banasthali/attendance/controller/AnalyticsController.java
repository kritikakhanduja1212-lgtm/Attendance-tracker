package com.banasthali.attendance.controller;

import com.banasthali.attendance.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {
    
    private final AnalyticsService analyticsService;
    
    /**
     * Get overall system statistics
     */
    @GetMapping("/system/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getSystemStatistics() {
        Map<String, Object> stats = analyticsService.getSystemStatistics();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get attendance statistics for date range
     */
    @GetMapping("/attendance/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getAttendanceStatistics(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> stats = analyticsService.getAttendanceStatistics(startDate, endDate);
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get student performance analytics
     */
    @GetMapping("/student/{rollNo}/performance")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'PARENT')")
    public ResponseEntity<Map<String, Object>> getStudentPerformance(@PathVariable String rollNo) {
        Map<String, Object> performance = analyticsService.getStudentPerformance(rollNo);
        return ResponseEntity.ok(performance);
    }
    
    /**
     * Get class-wise attendance statistics
     */
    @GetMapping("/class/{classId}/attendance")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getClassAttendanceStatistics(@PathVariable Long classId) {
        Map<String, Object> stats = analyticsService.getClassAttendanceStatistics(classId);
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get subject-wise attendance statistics
     */
    @GetMapping("/subject/{subjectId}/attendance")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getSubjectAttendanceStatistics(@PathVariable Long subjectId) {
        Map<String, Object> stats = analyticsService.getSubjectAttendanceStatistics(subjectId);
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get attendance trends over time
     */
    @GetMapping("/student/{rollNo}/trends")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'PARENT')")
    public ResponseEntity<Map<String, Object>> getAttendanceTrends(
            @PathVariable String rollNo,
            @RequestParam(defaultValue = "6") int months) {
        Map<String, Object> trends = analyticsService.getAttendanceTrends(rollNo, months);
        return ResponseEntity.ok(trends);
    }
    
    /**
     * Get leave request statistics
     */
    @GetMapping("/leave/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getLeaveStatistics() {
        Map<String, Object> stats = analyticsService.getLeaveStatistics();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get user activity statistics
     */
    @GetMapping("/user/activity")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getUserActivityStatistics() {
        Map<String, Object> stats = analyticsService.getUserActivityStatistics();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get system health metrics
     */
    @GetMapping("/system/health")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getSystemHealthMetrics() {
        Map<String, Object> metrics = analyticsService.getSystemHealthMetrics();
        return ResponseEntity.ok(metrics);
    }
}
