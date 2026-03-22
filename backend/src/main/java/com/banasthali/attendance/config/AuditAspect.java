package com.banasthali.attendance.config;

import com.banasthali.attendance.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;

@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {
    
    private final AuditService auditService;
    
    /**
     * Log successful operations
     */
    @AfterReturning(pointcut = "@annotation(com.banasthali.attendance.config.Auditable)", returning = "result")
    public void logSuccessfulOperation(JoinPoint joinPoint, Object result) {
        try {
            String username = getCurrentUsername();
            Long userId = getCurrentUserId();
            
            String methodName = joinPoint.getSignature().getName();
            String className = joinPoint.getTarget().getClass().getSimpleName();
            
            auditService.logAudit(
                userId,
                username,
                methodName.toUpperCase(),
                className,
                null,
                null,
                null,
                "Method: " + className + "." + methodName + " executed successfully"
            );
        } catch (Exception e) {
            // Silently fail to avoid breaking the application
        }
    }
    
    /**
     * Log failed operations
     */
    @AfterThrowing(pointcut = "@annotation(com.banasthali.attendance.config.Auditable)", throwing = "exception")
    public void logFailedOperation(JoinPoint joinPoint, Exception exception) {
        try {
            String username = getCurrentUsername();
            Long userId = getCurrentUserId();
            
            String methodName = joinPoint.getSignature().getName();
            String className = joinPoint.getTarget().getClass().getSimpleName();
            
            auditService.logFailure(
                userId,
                username,
                methodName.toUpperCase(),
                className,
                null,
                "Method: " + className + "." + methodName + " failed",
                exception.getMessage()
            );
        } catch (Exception e) {
            // Silently fail to avoid breaking the application
        }
    }
    
    /**
     * Get current username from security context
     */
    private String getCurrentUsername() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                return authentication.getName();
            }
        } catch (Exception e) {
            // Return default if not available
        }
        return "SYSTEM";
    }
    
    /**
     * Get current user ID from security context
     */
    private Long getCurrentUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                Object principal = authentication.getPrincipal();
                if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                    // Try to extract user ID from principal
                    // This depends on your UserDetails implementation
                    return null; // Return null if not available
                }
            }
        } catch (Exception e) {
            // Return null if not available
        }
        return null;
    }
    
    /**
     * Get client IP address
     */
    private String getClientIpAddress() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String xForwardedFor = request.getHeader("X-Forwarded-For");
                if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                    return xForwardedFor.split(",")[0].trim();
                }
                return request.getRemoteAddr();
            }
        } catch (Exception e) {
            // Return null if not available
        }
        return null;
    }
}
