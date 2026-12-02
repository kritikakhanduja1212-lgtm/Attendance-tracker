package com.banasthali.attendance.service;

import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Runs every day at 8:00 AM and sends low-attendance alerts
 * to all students (and their parents) whose attendance < 75%.
 */
@Component
public class AttendanceAlertScheduler {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private EmailNotificationService emailNotificationService;

    private static final BigDecimal THRESHOLD = BigDecimal.valueOf(75);

    // Every day at 08:00 AM
    @Scheduled(cron = "0 0 8 * * *")
    public void sendDailyLowAttendanceAlerts() {
        List<Student> lowStudents = studentRepository.findByAttendancePercentageLessThan(THRESHOLD);

        if (lowStudents.isEmpty()) {
            System.out.println("[SCHEDULER] No students below 75% attendance today.");
            return;
        }

        System.out.println("[SCHEDULER] Sending low-attendance alerts to " + lowStudents.size() + " student(s).");

        for (Student student : lowStudents) {
            double pct = student.getAttendancePercentage().doubleValue();

            // Email student
            if (student.getEmail() != null && !student.getEmail().isBlank()) {
                emailNotificationService.sendLowAttendanceAlert(
                    student.getEmail(), student.getName(), pct);
            }

            // Email parent
            parentRepository.findByStudentRollNo(student.getRollNo()).ifPresent(parent -> {
                if (parent.getEmail() != null && !parent.getEmail().isBlank()) {
                    emailNotificationService.sendLowAttendanceAlertToParent(
                        parent.getEmail(), parent.getParentName(),
                        student.getName(), student.getRollNo(), pct);
                }
            });
        }
    }
}
