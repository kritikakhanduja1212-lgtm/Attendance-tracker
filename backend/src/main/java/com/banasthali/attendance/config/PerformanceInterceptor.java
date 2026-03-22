package com.banasthali.attendance.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Slf4j
@Component
public class PerformanceInterceptor implements HandlerInterceptor {
    
    private static final String START_TIME = "startTime";
    private static final long THRESHOLD_MS = 1000; // Log if request takes more than 1 second
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        request.setAttribute(START_TIME, System.currentTimeMillis());
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        long startTime = (long) request.getAttribute(START_TIME);
        long duration = System.currentTimeMillis() - startTime;
        
        String method = request.getMethod();
        String uri = request.getRequestURI();
        int status = response.getStatus();
        
        // Log slow requests
        if (duration > THRESHOLD_MS) {
            log.warn("SLOW REQUEST: {} {} - Status: {} - Duration: {}ms", method, uri, status, duration);
        } else {
            log.debug("REQUEST: {} {} - Status: {} - Duration: {}ms", method, uri, status, duration);
        }
        
        // Store metrics for monitoring
        storeMetrics(method, uri, status, duration);
    }
    
    /**
     * Store performance metrics for monitoring
     * This can be extended to store metrics in a database or monitoring system
     */
    private void storeMetrics(String method, String uri, int status, long duration) {
        // TODO: Implement metrics storage
        // This could be extended to:
        // - Store in database
        // - Send to monitoring system (Prometheus, DataDog, etc.)
        // - Calculate statistics
    }
}
