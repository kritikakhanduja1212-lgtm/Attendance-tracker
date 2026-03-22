package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.AttendanceDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Attendance;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.AttendanceRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportGenerationService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceMarkingService attendanceMarkingService;

    /**
     * Generate attendance report for a class
     */
    public Map<String, Object> generateClassAttendanceReport(Long subjectId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findBySubjectIdAndAttendanceDateBetween(
            subjectId, startDate, endDate
        );

        Map<String, Object> report = new HashMap<>();
        report.put("reportType", "Class Attendance Report");
        report.put("subjectId", subjectId);
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("generatedAt", LocalDate.now());
        report.put("totalRecords", records.size());

        // Group by student
        Map<String, List<Attendance>> byStudent = records.stream()
            .collect(Collectors.groupingBy(Attendance::getRollNo));

        List<Map<String, Object>> studentReports = new ArrayList<>();
        for (Map.Entry<String, List<Attendance>> entry : byStudent.entrySet()) {
            Map<String, Object> studentReport = new HashMap<>();
            studentReport.put("rollNo", entry.getKey());
            studentReport.put("totalClasses", entry.getValue().size());
            
            long present = entry.getValue().stream()
                .filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT)
                .count();
            studentReport.put("present", present);
            studentReport.put("percentage", (present * 100.0) / entry.getValue().size());
            
            studentReports.add(studentReport);
        }

        report.put("studentReports", studentReports);
        return report;
    }

    /**
     * Generate student attendance report
     */
    public Map<String, Object> generateStudentAttendanceReport(String rollNo, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findByRollNoAndAttendanceDateBetween(
            rollNo, startDate, endDate
        );

        Student student = studentRepository.findByRollNo(rollNo).orElse(null);
        AttendanceStatisticsDTO stats = attendanceMarkingService.calculateStatistics(rollNo);

        Map<String, Object> report = new HashMap<>();
        report.put("reportType", "Student Attendance Report");
        report.put("rollNo", rollNo);
        report.put("studentName", student != null ? student.getName() : "Unknown");
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("generatedAt", LocalDate.now());

        // Statistics
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalClasses", stats.getTotalClasses());
        statistics.put("present", stats.getPresent());
        statistics.put("absent", stats.getAbsent());
        statistics.put("late", stats.getLate());
        statistics.put("excused", stats.getExcused());
        statistics.put("percentage", stats.getAttendancePercentage());
        statistics.put("status", stats.getStatus());
        report.put("statistics", statistics);

        // Detailed records
        List<Map<String, Object>> detailedRecords = new ArrayList<>();
        for (Attendance record : records) {
            Map<String, Object> detail = new HashMap<>();
            detail.put("date", record.getAttendanceDate());
            detail.put("status", record.getStatus());
            detail.put("remarks", record.getRemarks());
            detailedRecords.add(detail);
        }
        report.put("detailedRecords", detailedRecords);

        return report;
    }

    /**
     * Generate teacher performance report
     */
    public Map<String, Object> generateTeacherPerformanceReport(Long teacherId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> records = attendanceRepository.findAll().stream()
            .filter(a -> a.getMarkedBy() != null && a.getMarkedBy().equals(teacherId))
            .filter(a -> !a.getAttendanceDate().isBefore(startDate) && !a.getAttendanceDate().isAfter(endDate))
            .collect(Collectors.toList());

        Map<String, Object> report = new HashMap<>();
        report.put("reportType", "Teacher Performance Report");
        report.put("teacherId", teacherId);
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("generatedAt", LocalDate.now());

        // Statistics
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalAttendanceMarked", records.size());
        statistics.put("uniqueStudents", records.stream()
            .map(Attendance::getRollNo)
            .distinct()
            .count());
        statistics.put("uniqueClasses", records.stream()
            .map(Attendance::getSubjectId)
            .distinct()
            .count());
        report.put("statistics", statistics);

        return report;
    }

    /**
     * Generate system statistics report
     */
    public Map<String, Object> generateSystemStatisticsReport() {
        List<Student> allStudents = studentRepository.findAll();
        List<Attendance> allAttendance = attendanceRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("reportType", "System Statistics Report");
        report.put("generatedAt", LocalDate.now());

        // Overall statistics
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalStudents", allStudents.size());
        statistics.put("totalAttendanceRecords", allAttendance.size());

        // Average attendance
        double avgAttendance = allStudents.stream()
            .mapToDouble(s -> s.getAttendancePercentage() != null ? s.getAttendancePercentage().doubleValue() : 0)
            .average()
            .orElse(0);
        statistics.put("averageAttendance", avgAttendance);

        // Attendance distribution
        long highAttendance = allStudents.stream()
            .filter(s -> s.getAttendancePercentage() != null && s.getAttendancePercentage().doubleValue() >= 75)
            .count();
        long mediumAttendance = allStudents.stream()
            .filter(s -> s.getAttendancePercentage() != null && 
                    s.getAttendancePercentage().doubleValue() >= 60 && 
                    s.getAttendancePercentage().doubleValue() < 75)
            .count();
        long lowAttendance = allStudents.stream()
            .filter(s -> s.getAttendancePercentage() != null && s.getAttendancePercentage().doubleValue() < 60)
            .count();

        statistics.put("highAttendance", highAttendance);
        statistics.put("mediumAttendance", mediumAttendance);
        statistics.put("lowAttendance", lowAttendance);

        report.put("statistics", statistics);
        return report;
    }

    /**
     * Generate attendance trend report
     */
    public Map<String, Object> generateAttendanceTrendReport(String rollNo, int months) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(months);

        List<Attendance> records = attendanceRepository.findByRollNoAndAttendanceDateBetween(
            rollNo, startDate, endDate
        );

        Map<String, Object> report = new HashMap<>();
        report.put("reportType", "Attendance Trend Report");
        report.put("rollNo", rollNo);
        report.put("months", months);
        report.put("generatedAt", LocalDate.now());

        // Group by month
        Map<String, Long> monthlyTrend = new HashMap<>();
        for (Attendance record : records) {
            String month = record.getAttendanceDate().getYear() + "-" + 
                          String.format("%02d", record.getAttendanceDate().getMonthValue());
            monthlyTrend.put(month, monthlyTrend.getOrDefault(month, 0L) + 1);
        }

        report.put("monthlyTrend", monthlyTrend);
        return report;
    }

    /**
     * Export report as CSV format
     */
    public String exportReportAsCSV(Map<String, Object> report) {
        StringBuilder csv = new StringBuilder();
        
        // Header
        csv.append("Report Type,").append(report.get("reportType")).append("\n");
        csv.append("Generated At,").append(report.get("generatedAt")).append("\n");
        csv.append("\n");

        // Content based on report type
        String reportType = (String) report.get("reportType");
        if (reportType.contains("Attendance")) {
            csv.append("Date,Status,Remarks\n");
            List<Map<String, Object>> records = (List<Map<String, Object>>) report.get("detailedRecords");
            if (records != null) {
                for (Map<String, Object> record : records) {
                    csv.append(record.get("date")).append(",")
                       .append(record.get("status")).append(",")
                       .append(record.get("remarks")).append("\n");
                }
            }
        }

        return csv.toString();
    }

    /**
     * Export report as JSON format
     */
    public String exportReportAsJSON(Map<String, Object> report) {
        // Simple JSON conversion (in production, use Jackson or Gson)
        return report.toString();
    }

    /**
     * Get report summary
     */
    public Map<String, Object> getReportSummary(String reportType) {
        Map<String, Object> summary = new HashMap<>();
        summary.put("reportType", reportType);
        summary.put("description", getReportDescription(reportType));
        summary.put("generatedAt", LocalDate.now());
        return summary;
    }

    private String getReportDescription(String reportType) {
        return switch (reportType) {
            case "Class Attendance Report" -> "Attendance report for a specific class";
            case "Student Attendance Report" -> "Attendance report for a specific student";
            case "Teacher Performance Report" -> "Performance report for a specific teacher";
            case "System Statistics Report" -> "Overall system statistics";
            case "Attendance Trend Report" -> "Attendance trend over time";
            default -> "Unknown report type";
        };
    }
}
