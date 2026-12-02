package com.banasthali.attendance.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class TeacherDTO {
    private Long teacherId;
    private Long userId;
    private String name;
    private String email;
    private String department;
    private Integer experienceYears;
    private Integer semester;
    private Boolean isActive;
}
