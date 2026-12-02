package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDTO {
    private Long attendanceId;
    private String rollNo;
    private Long subjectId;
    private String subjectName;
    private LocalDate attendanceDate;
    private String status;
    private String remarks;
    private Long markedBy;
}
