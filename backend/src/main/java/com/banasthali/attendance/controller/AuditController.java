package com.banasthali.attendance.controller;

import com.banasthali.attendance.model.AuditLog;
import com.banasthali.attendance.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AuditController {
    
    private final AuditService auditService;
    
    /**
     * Get all audit logs
     */
    @GetMapping
    public ResponseEntity<List<AuditLog>> getAllAuditLogs() {
        List<AuditLog> logs = auditService.getAllAuditLogs();
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs for a specific user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AuditLog>> getUserAuditLogs(@PathVariable Long userId) {
        List<AuditLog> logs = auditService.getUserAuditLogs(userId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs by action type
     */
    @GetMapping("/action/{actionType}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByActionType(@PathVariable String actionType) {
        List<AuditLog> logs = auditService.getAuditLogsByActionType(actionType);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs by resource type
     */
    @GetMapping("/resource/{resourceType}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByResourceType(@PathVariable String resourceType) {
        List<AuditLog> logs = auditService.getAuditLogsByResourceType(resourceType);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs by resource ID
     */
    @GetMapping("/resource-id/{resourceId}")
    public ResponseEntity<List<AuditLog>> getAuditLogsByResourceId(@PathVariable Long resourceId) {
        List<AuditLog> logs = auditService.getAuditLogsByResourceId(resourceId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs within date range
     */
    @GetMapping("/date-range")
    public ResponseEntity<List<AuditLog>> getAuditLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<AuditLog> logs = auditService.getAuditLogsByDateRange(startDate, endDate);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit logs for user within date range
     */
    @GetMapping("/user/{userId}/date-range")
    public ResponseEntity<List<AuditLog>> getUserAuditLogsByDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<AuditLog> logs = auditService.getUserAuditLogsByDateRange(userId, startDate, endDate);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get failed operations
     */
    @GetMapping("/failures")
    public ResponseEntity<List<AuditLog>> getFailedOperations() {
        List<AuditLog> logs = auditService.getFailedOperations();
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get audit log by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<AuditLog> getAuditLogById(@PathVariable Long id) {
        AuditLog log = auditService.getAuditLogById(id);
        if (log != null) {
            return ResponseEntity.ok(log);
        }
        return ResponseEntity.notFound().build();
    }
    
    /**
     * Get audit statistics
     */
    @GetMapping("/statistics/summary")
    public ResponseEntity<Map<String, Object>> getAuditStatistics() {
        List<AuditLog> allLogs = auditService.getAllAuditLogs();
        
        long totalLogs = allLogs.size();
        long successCount = allLogs.stream().filter(log -> "SUCCESS".equals(log.getStatus())).count();
        long failureCount = allLogs.stream().filter(log -> "FAILURE".equals(log.getStatus())).count();
        
        return ResponseEntity.ok(Map.of(
            "totalLogs", totalLogs,
            "successCount", successCount,
            "failureCount", failureCount,
            "successRate", totalLogs > 0 ? (successCount * 100.0 / totalLogs) : 0
        ));
    }
}
