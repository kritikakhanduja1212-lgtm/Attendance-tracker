package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDTO {
    private String rollNo;
    private Long userId;
    private String name;
    private String email;
    private String branch;
    private String batch;
    private Integer semester;
    private String phone;
    private BigDecimal attendancePercentage;
    private Integer totalClasses;
    private Integer classesAttended;
}
