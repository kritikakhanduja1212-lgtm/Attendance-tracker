package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequestDTO {
    private Long leaveId;
    private String rollNo;
    private String reason;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private String remarks;
    private Long approvedBy;
}
