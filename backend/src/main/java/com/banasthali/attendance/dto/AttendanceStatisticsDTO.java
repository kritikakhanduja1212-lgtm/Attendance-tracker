package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceStatisticsDTO {
    private Integer totalClasses;
    private Integer present;
    private Integer absent;
    private Integer late;
    private Integer excused;
    private BigDecimal attendancePercentage;
    private String status;
}
