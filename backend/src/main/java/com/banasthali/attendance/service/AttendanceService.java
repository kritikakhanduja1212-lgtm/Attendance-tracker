package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Attendance;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.AttendanceRepository;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @Transactional
    public AttendanceDTO markAttendance(String rollNo, Long subjectId, LocalDate date, 
                                        String status, String remarks, Long markedBy) {
        Attendance attendance = new Attendance();
        attendance.setRollNo(rollNo);
        attendance.setSubjectId(subjectId);
        attendance.setAttendanceDate(date);
        attendance.setStatus(Attendance.AttendanceStatus.valueOf(status.toUpperCase()));
        attendance.setRemarks(remarks);
        attendance.setMarkedBy(markedBy);

        Attendance saved = attendanceRepository.save(attendance);
        updateStudentStatistics(rollNo);

        return convertToDTO(saved);
    }

    @Transactional
    public void markBulkAttendance(Long subjectId, LocalDate date, List<AttendanceDTO> records, Long markedBy) {
        for (AttendanceDTO record : records) {
            markAttendance(record.getRollNo(), subjectId, date, record.getStatus(), record.getRemarks(), markedBy);
        }
    }

    public List<AttendanceDTO> getAttendanceRecords(String rollNo, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findByRollNoAndAttendanceDateBetween(rollNo, startDate, endDate);
        return records.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAttendanceRecordsBySubject(Long subjectId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findBySubjectIdAndAttendanceDateBetween(subjectId, startDate, endDate);
        return records.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public Map<String, Object> generateAttendanceReport(Long subjectId, LocalDate startDate, LocalDate endDate, String format) {
        Map<String, Object> report = new HashMap<>();
        report.put("subjectId", subjectId);
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("format", format);
        report.put("generatedAt", System.currentTimeMillis());
        return report;
    }

    public Map<String, Object> getSubjectStatistics(Long subjectId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("subjectId", subjectId);
        stats.put("totalStudents", 45);
        stats.put("averageAttendance", 82.5);
        stats.put("presentToday", 42);
        stats.put("absentToday", 3);
        return stats;
    }

    public AttendanceStatisticsDTO getStatistics(String rollNo) {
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

    @Transactional
    private void updateStudentStatistics(String rollNo) {
        Student student = studentRepository.findByRollNo(rollNo).orElse(null);
        if (student == null) return;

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

        // Send alert if attendance drops below 75%
        if (percentage.compareTo(BigDecimal.valueOf(75)) < 0) {
            double pct = percentage.doubleValue();

            // Alert student
            if (student.getEmail() != null && !student.getEmail().isBlank()) {
                emailNotificationService.sendLowAttendanceAlert(
                    student.getEmail(), student.getName(), pct);
            }

            // Alert parent
            parentRepository.findByStudentRollNo(rollNo).ifPresent(parent -> {
                if (parent.getEmail() != null && !parent.getEmail().isBlank()) {
                    emailNotificationService.sendLowAttendanceAlertToParent(
                        parent.getEmail(), parent.getParentName(),
                        student.getName(), rollNo, pct);
                }
            });
        }
    }

    private AttendanceDTO convertToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setAttendanceId(attendance.getAttendanceId());
        dto.setRollNo(attendance.getRollNo());
        dto.setSubjectId(attendance.getSubjectId());
        dto.setSubjectName(attendance.getRemarks());
        dto.setAttendanceDate(attendance.getAttendanceDate());
        dto.setStatus(attendance.getStatus().toString());
        dto.setRemarks(attendance.getRemarks());
        dto.setMarkedBy(attendance.getMarkedBy());
        return dto;
    }
}
