package com.banasthali.attendance.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class EmailNotificationService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    /**
     * Send email notification for attendance marked
     */
    @Transactional
    public void sendAttendanceMarkedEmail(String studentEmail, String studentName, String subject, String status) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", studentEmail);
        emailData.put("subject", "Attendance Marked - " + subject);
        emailData.put("body", buildAttendanceEmailBody(studentName, subject, status));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for low attendance
     */
    @Transactional
    public void sendLowAttendanceAlert(String studentEmail, String studentName, double attendancePercentage) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", studentEmail);
        emailData.put("subject", "Low Attendance Alert");
        emailData.put("body", buildLowAttendanceEmailBody(studentName, attendancePercentage));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for leave request status
     */
    @Transactional
    public void sendLeaveStatusEmail(String studentEmail, String studentName, String status, String reason) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", studentEmail);
        emailData.put("subject", "Leave Request " + status);
        emailData.put("body", buildLeaveStatusEmailBody(studentName, status, reason));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for user approval
     */
    @Transactional
    public void sendUserApprovalEmail(String userEmail, String userName, String status, String reason) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", userEmail);
        emailData.put("subject", "Account " + status);
        emailData.put("body", buildUserApprovalEmailBody(userName, status, reason));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for attendance report
     */
    @Transactional
    public void sendAttendanceReportEmail(String email, String reportType, String reportContent) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", email);
        emailData.put("subject", "Attendance Report - " + reportType);
        emailData.put("body", buildReportEmailBody(reportType, reportContent));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for class schedule
     */
    @Transactional
    public void sendClassScheduleEmail(String email, String className, String schedule) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", email);
        emailData.put("subject", "Class Schedule - " + className);
        emailData.put("body", buildScheduleEmailBody(className, schedule));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for pending approvals
     */
    @Transactional
    public void sendPendingApprovalsEmail(String adminEmail, int pendingCount) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", adminEmail);
        emailData.put("subject", "Pending User Approvals");
        emailData.put("body", buildPendingApprovalsEmailBody(pendingCount));
        
        sendEmail(emailData);
    }

    /**
     * Send email notification for system alert
     */
    @Transactional
    public void sendSystemAlertEmail(String adminEmail, String alertType, String alertMessage) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", adminEmail);
        emailData.put("subject", "System Alert - " + alertType);
        emailData.put("body", buildSystemAlertEmailBody(alertType, alertMessage));
        
        sendEmail(emailData);
    }

    /**
     * Send low attendance alert to BOTH student and parent
     */
    public void sendLowAttendanceAlertToParent(String parentEmail, String parentName,
                                                String studentName, String rollNo, double percentage) {
        Map<String, String> emailData = new HashMap<>();
        emailData.put("to", parentEmail);
        emailData.put("subject", "⚠️ Low Attendance Alert for " + studentName);
        emailData.put("body",
            "Dear " + parentName + ",\n\n" +
            "This is to inform you that your ward " + studentName + " (Roll No: " + rollNo + ")\n" +
            "has an attendance of " + String.format("%.2f", percentage) + "%, which is below the required 75%.\n\n" +
            "Please encourage them to attend classes regularly to avoid academic penalties.\n\n" +
            "Regards,\nBanasthali Vidyapith – Attendance Management System");
        sendEmail(emailData);
    }

    /**
     * Core email sending method using JavaMailSender
     */
    private void sendEmail(Map<String, String> emailData) {
        String to      = emailData.get("to");
        String subject = emailData.get("subject");
        String body    = emailData.get("body");

        System.out.println("[EMAIL] To: " + to + " | Subject: " + subject + " | " + LocalDateTime.now());

        if (mailSender == null || fromEmail == null || fromEmail.isBlank()
                || fromEmail.equals("your-email@gmail.com")) {
            System.out.println("[EMAIL] Mail not configured – skipping actual send. Body:\n" + body);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            System.out.println("[EMAIL] Sent successfully to " + to);
        } catch (Exception e) {
            System.err.println("[EMAIL] Failed to send to " + to + ": " + e.getMessage());
        }
    }

    // Email body builders
    private String buildAttendanceEmailBody(String studentName, String subject, String status) {
        return "Dear " + studentName + ",\n\n" +
               "Your attendance for " + subject + " has been marked as " + status + ".\n\n" +
               "If you have any questions, please contact your teacher.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildLowAttendanceEmailBody(String studentName, double percentage) {
        return "Dear " + studentName + ",\n\n" +
               "Your current attendance is " + percentage + "%, which is below the minimum requirement of 75%.\n\n" +
               "Please ensure regular attendance to avoid any academic penalties.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildLeaveStatusEmailBody(String studentName, String status, String reason) {
        return "Dear " + studentName + ",\n\n" +
               "Your leave request has been " + status + ".\n" +
               "Reason: " + reason + "\n\n" +
               "Please contact your teacher for more details.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildUserApprovalEmailBody(String userName, String status, String reason) {
        return "Dear " + userName + ",\n\n" +
               "Your account has been " + status + ".\n" +
               (reason != null ? "Reason: " + reason + "\n\n" : "") +
               "You can now login to the system.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildReportEmailBody(String reportType, String reportContent) {
        return "Dear User,\n\n" +
               "Your " + reportType + " report is attached.\n\n" +
               reportContent + "\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildScheduleEmailBody(String className, String schedule) {
        return "Dear Student,\n\n" +
               "Your class schedule for " + className + " is:\n\n" +
               schedule + "\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildPendingApprovalsEmailBody(int pendingCount) {
        return "Dear Administrator,\n\n" +
               "You have " + pendingCount + " pending user approvals.\n" +
               "Please review and approve/reject them as soon as possible.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }

    private String buildSystemAlertEmailBody(String alertType, String alertMessage) {
        return "Dear Administrator,\n\n" +
               "System Alert: " + alertType + "\n" +
               "Message: " + alertMessage + "\n\n" +
               "Please take necessary action.\n\n" +
               "Best regards,\n" +
               "Attendance Management System";
    }
}
