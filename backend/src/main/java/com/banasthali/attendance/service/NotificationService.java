package com.banasthali.attendance.service;

import com.banasthali.attendance.model.Notification;
import com.banasthali.attendance.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@RequiredArgsConstructor
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();
    
    /**
     * Add SSE emitter for real-time notifications
     */
    public void addEmitter(SseEmitter emitter) {
        emitters.add(emitter);
        
        // Remove emitter on timeout
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onCompletion(() -> emitters.remove(emitter));
    }
    
    /**
     * Send notification to all connected clients
     */
    public void broadcastNotification(Notification notification) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                    .id(notification.getNotificationId().toString())
                    .name("notification")
                    .data(notification)
                    .build());
            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }
    }
    
    /**
     * Send notification to specific user
     */
    public void sendNotification(Long userId, String type, String subject, String message) {
        if (userId == null) return; // skip if no target user
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(Notification.NotificationType.valueOf(type));
        notification.setSubject(subject);
        notification.setMessage(message);
        notification.setStatus(Notification.NotificationStatus.UNREAD);
        notification.setCreatedAt(LocalDateTime.now());
        
        Notification saved = notificationRepository.save(notification);
        broadcastNotification(saved);
    }
    
    /**
     * Send notification to multiple users
     */
    public void sendBulkNotification(List<Long> userIds, String type, String subject, String message) {
        for (Long userId : userIds) {
            sendNotification(userId, type, subject, message);
        }
    }
    
    /**
     * Get notifications for user
     */
    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserId(userId);
    }
    
    /**
     * Get unread notifications for user
     */
    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndStatus(userId, Notification.NotificationStatus.UNREAD);
    }
    
    /**
     * Mark notification as read
     */
    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId).orElse(null);
        if (notification != null) {
            notification.setStatus(Notification.NotificationStatus.READ);
            notification.setSentAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }
    
    /**
     * Mark all notifications as read for user
     */
    public void markAllAsRead(Long userId) {
        List<Notification> notifications = getUnreadNotifications(userId);
        for (Notification notification : notifications) {
            markAsRead(notification.getNotificationId());
        }
    }
    
    /**
     * Delete notification
     */
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }
    
    /**
     * Delete all notifications for user
     */
    public void deleteAllNotifications(Long userId) {
        List<Notification> notifications = getUserNotifications(userId);
        notificationRepository.deleteAll(notifications);
    }
    
    /**
     * Get notification count for user
     */
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndStatus(userId, Notification.NotificationStatus.UNREAD);
    }
    
    /**
     * Send attendance notification
     */
    public void sendAttendanceNotification(Long userId, String message) {
        sendNotification(userId, "ATTENDANCE", "Attendance Update", message);
    }
    
    /**
     * Send leave notification
     */
    public void sendLeaveNotification(Long userId, String message) {
        sendNotification(userId, "LEAVE", "Leave Request", message);
    }
    
    /**
     * Send approval notification
     */
    public void sendApprovalNotification(Long userId, String message) {
        sendNotification(userId, "APPROVAL", "Approval Status", message);
    }
    
    /**
     * Send system notification
     */
    public void sendSystemNotification(Long userId, String message) {
        sendNotification(userId, "SYSTEM", "System Alert", message);
    }
}
