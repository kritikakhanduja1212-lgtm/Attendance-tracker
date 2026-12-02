package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Attendance;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.AttendanceRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AttendanceMarkingService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Mark attendance for a single student
     */
    @Transactional
    public AttendanceDTO markAttendance(String rollNo, Long subjectId, LocalDate date,
                                        String status, String remarks, Long markedBy) {
        // Check if attendance already marked for this date
        List<Attendance> existing = attendanceRepository.findByRollNoAndAttendanceDateBetween(
            rollNo, date, date
        );
        
        if (!existing.isEmpty()) {
            // Update existing record
            Attendance attendance = existing.get(0);
            attendance.setStatus(Attendance.AttendanceStatus.valueOf(status.toUpperCase()));
            attendance.setRemarks(remarks);
            Attendance updated = attendanceRepository.save(attendance);
            updateStudentStatistics(rollNo);
            return convertToDTO(updated);
        }
        
        // Create new attendance record
        Attendance attendance = new Attendance();
        attendance.setRollNo(rollNo);
        attendance.setSubjectId(subjectId);
        attendance.setAttendanceDate(date);
        attendance.setStatus(Attendance.AttendanceStatus.valueOf(status.toUpperCase()));
        attendance.setRemarks(remarks);
        attendance.setMarkedBy(markedBy);

        Attendance saved = attendanceRepository.save(attendance);
        updateStudentStatistics(rollNo);

        // Send notification to student
        notificationService.sendNotification(
            null,
            "Attendance Marked",
            "Your attendance has been marked as " + status,
            "ATTENDANCE_MARKED"
        );

        return convertToDTO(saved);
    }

    /**
     * Mark attendance for multiple students (bulk operation)
     */
    @Transactional
    public int markBulkAttendance(Long subjectId, LocalDate date, List<AttendanceDTO> records, Long markedBy) {
        int successCount = 0;
        
        for (AttendanceDTO record : records) {
            try {
                markAttendance(record.getRollNo(), subjectId, date, record.getStatus(), 
                              record.getRemarks(), markedBy);
                successCount++;
            } catch (Exception e) {
                // Log error and continue with next record
                System.err.println("Error marking attendance for " + record.getRollNo() + ": " + e.getMessage());
            }
        }
        
        return successCount;
    }

    /**
     * Get attendance records for a student within date range
     */
    public List<AttendanceDTO> getAttendanceRecords(String rollNo, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findByRollNoAndAttendanceDateBetween(
            rollNo, startDate, endDate
        );
        return records.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get attendance records for a subject within date range
     */
    public List<AttendanceDTO> getAttendanceRecordsBySubject(Long subjectId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findBySubjectIdAndAttendanceDateBetween(
            subjectId, startDate, endDate
        );
        return records.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Calculate attendance statistics for a student
     */
    public AttendanceStatisticsDTO calculateStatistics(String rollNo) {
        List<Attendance> records = attendanceRepository.findByRollNo(rollNo);

        long total = records.size();
        long present = records.stream()
            .filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT)
            .count();
        long absent = records.stream()
            .filter(a -> a.getStatus() == Attendance.AttendanceStatus.ABSENT)
            .count();
        long late = records.stream()
            .filter(a -> a.getStatus() == Attendance.AttendanceStatus.LATE)
            .count();
        long excused = records.stream()
            .filter(a -> a.getStatus() == Attendance.AttendanceStatus.EXCUSED)
            .count();

        BigDecimal percentage = total > 0
            ? BigDecimal.valueOf((present * 100.0) / total).setScale(2, BigDecimal.ROUND_HALF_UP)
            : BigDecimal.ZERO;

        String status = percentage.compareTo(BigDecimal.valueOf(75)) >= 0 ? "GOOD" : "WARNING";

        return new AttendanceStatisticsDTO(
            (int) total,
            (int) present,
            (int) absent,
            (int) late,
            (int) excused,
            percentage,
            status
        );
    }

    /**
     * Check if student meets minimum attendance requirement
     */
    public boolean meetsMinimumAttendance(String rollNo, int minimumPercentage) {
        AttendanceStatisticsDTO stats = calculateStatistics(rollNo);
        return stats.getAttendancePercentage().compareTo(BigDecimal.valueOf(minimumPercentage)) >= 0;
    }

    /**
     * Get attendance summary for a class on a specific date
     */
    public AttendanceDTO getClassAttendanceSummary(Long subjectId, LocalDate date) {
        List<Attendance> records = attendanceRepository.findBySubjectIdAndAttendanceDateBetween(
            subjectId, date, date
        );
        
        long total = records.size();
        long present = records.stream()
            .filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT)
            .count();
        
        AttendanceDTO summary = new AttendanceDTO();
        summary.setSubjectId(subjectId);
        summary.setAttendanceDate(date);
        summary.setRemarks("Total: " + total + ", Present: " + present);
        
        return summary;
    }

    /**
     * Update student attendance statistics
     */
    @Transactional
    private void updateStudentStatistics(String rollNo) {
        Student student = studentRepository.findByRollNo(rollNo).orElse(null);
        if (student != null) {
            List<Attendance> records = attendanceRepository.findByRollNo(rollNo);
            long present = records.stream()
                .filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT)
                .count();

            student.setTotalClasses(records.size());
            student.setClassesAttended((int) present);

            BigDecimal percentage = records.size() > 0
                ? BigDecimal.valueOf((present * 100.0) / records.size()).setScale(2, BigDecimal.ROUND_HALF_UP)
                : BigDecimal.ZERO;
            student.setAttendancePercentage(percentage);

            studentRepository.save(student);
        }
    }

    /**
     * Mark attendance as excused (for approved leave)
     */
    @Transactional
    public void markAsExcused(String rollNo, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findByRollNoAndAttendanceDateBetween(
            rollNo, startDate, endDate
        );
        
        for (Attendance record : records) {
            if (record.getStatus() == Attendance.AttendanceStatus.ABSENT) {
                record.setStatus(Attendance.AttendanceStatus.EXCUSED);
                record.setRemarks("Marked as excused due to approved leave");
                attendanceRepository.save(record);
            }
        }
        
        updateStudentStatistics(rollNo);
    }

    private AttendanceDTO convertToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setAttendanceId(attendance.getAttendanceId());
        dto.setRollNo(attendance.getRollNo());
        dto.setSubjectId(attendance.getSubjectId());
        dto.setSubjectName(attendance.getRemarks()); // remarks stores subject name
        dto.setAttendanceDate(attendance.getAttendanceDate());
        dto.setStatus(attendance.getStatus().toString());
        dto.setRemarks(attendance.getRemarks());
        dto.setMarkedBy(attendance.getMarkedBy());
        return dto;
    }
}
