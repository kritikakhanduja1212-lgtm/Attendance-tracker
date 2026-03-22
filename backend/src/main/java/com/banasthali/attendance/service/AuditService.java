package com.banasthali.attendance.service;

import com.banasthali.attendance.model.AuditLog;
import com.banasthali.attendance.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditService {
    
    private final AuditLogRepository auditLogRepository;
    
    /**
     * Log an audit event
     */
    public void logAudit(Long userId, String username, String actionType, String resourceType,
                        Long resourceId, String oldValue, String newValue, String description) {
        logAudit(userId, username, actionType, resourceType, resourceId, oldValue, newValue, description, "SUCCESS", null);
    }
    
    /**
     * Log an audit event with status
     */
    public void logAudit(Long userId, String username, String actionType, String resourceType,
                        Long resourceId, String oldValue, String newValue, String description,
                        String status, String errorMessage) {
        AuditLog auditLog = new AuditLog();
        auditLog.setUserId(userId);
        auditLog.setUsername(username);
        auditLog.setActionType(actionType);
        auditLog.setResourceType(resourceType);
        auditLog.setResourceId(resourceId);
        auditLog.setOldValue(oldValue);
        auditLog.setNewValue(newValue);
        auditLog.setDescription(description);
        auditLog.setStatus(status);
        auditLog.setErrorMessage(errorMessage);
        auditLog.setTimestamp(LocalDateTime.now());
        
        // Get request details
        HttpServletRequest request = getHttpServletRequest();
        if (request != null) {
            auditLog.setIpAddress(getClientIpAddress(request));
            auditLog.setUserAgent(request.getHeader("User-Agent"));
        }
        
        auditLogRepository.save(auditLog);
    }
    
    /**
     * Log a failed operation
     */
    public void logFailure(Long userId, String username, String actionType, String resourceType,
                          Long resourceId, String description, String errorMessage) {
        logAudit(userId, username, actionType, resourceType, resourceId, null, null, description, "FAILURE", errorMessage);
    }
    
    /**
     * Get audit logs for a user
     */
    public List<AuditLog> getUserAuditLogs(Long userId) {
        return auditLogRepository.findByUserId(userId);
    }
    
    /**
     * Get audit logs by action type
     */
    public List<AuditLog> getAuditLogsByActionType(String actionType) {
        return auditLogRepository.findByActionType(actionType);
    }
    
    /**
     * Get audit logs by resource type
     */
    public List<AuditLog> getAuditLogsByResourceType(String resourceType) {
        return auditLogRepository.findByResourceType(resourceType);
    }
    
    /**
     * Get audit logs by resource ID
     */
    public List<AuditLog> getAuditLogsByResourceId(Long resourceId) {
        return auditLogRepository.findByResourceId(resourceId);
    }
    
    /**
     * Get audit logs within date range
     */
    public List<AuditLog> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return auditLogRepository.findByDateRange(startDate, endDate);
    }
    
    /**
     * Get audit logs for user within date range
     */
    public List<AuditLog> getUserAuditLogsByDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        return auditLogRepository.findByUserIdAndDateRange(userId, startDate, endDate);
    }
    
    /**
     * Get failed operations
     */
    public List<AuditLog> getFailedOperations() {
        return auditLogRepository.findFailedOperations();
    }
    
    /**
     * Get audit log by ID
     */
    public AuditLog getAuditLogById(Long id) {
        return auditLogRepository.findById(id).orElse(null);
    }
    
    /**
     * Get all audit logs
     */
    public List<AuditLog> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }
    
    /**
     * Count user actions
     */
    public Long countUserActions(Long userId, String actionType, LocalDateTime since) {
        return auditLogRepository.countUserActions(userId, actionType, since);
    }
    
    /**
     * Get client IP address from request
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }
        
        return request.getRemoteAddr();
    }
    
    /**
     * Get current HTTP request
     */
    private HttpServletRequest getHttpServletRequest() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                return attributes.getRequest();
            }
        } catch (Exception e) {
            // Request context not available
        }
        return null;
    }
}
