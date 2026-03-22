package com.banasthali.attendance.repository;

import com.banasthali.attendance.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    
    List<AuditLog> findByUserId(Long userId);
    
    List<AuditLog> findByActionType(String actionType);
    
    List<AuditLog> findByResourceType(String resourceType);
    
    List<AuditLog> findByResourceId(Long resourceId);
    
    @Query("SELECT a FROM AuditLog a WHERE a.timestamp BETWEEN :startDate AND :endDate ORDER BY a.timestamp DESC")
    List<AuditLog> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                    @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT a FROM AuditLog a WHERE a.userId = :userId AND a.timestamp BETWEEN :startDate AND :endDate ORDER BY a.timestamp DESC")
    List<AuditLog> findByUserIdAndDateRange(@Param("userId") Long userId,
                                             @Param("startDate") LocalDateTime startDate,
                                             @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT a FROM AuditLog a WHERE a.actionType = :actionType AND a.timestamp BETWEEN :startDate AND :endDate ORDER BY a.timestamp DESC")
    List<AuditLog> findByActionTypeAndDateRange(@Param("actionType") String actionType,
                                                 @Param("startDate") LocalDateTime startDate,
                                                 @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT a FROM AuditLog a WHERE a.status = 'FAILURE' ORDER BY a.timestamp DESC")
    List<AuditLog> findFailedOperations();
    
    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.userId = :userId AND a.actionType = :actionType AND a.timestamp >= :since")
    Long countUserActions(@Param("userId") Long userId, 
                         @Param("actionType") String actionType,
                         @Param("since") LocalDateTime since);
}
