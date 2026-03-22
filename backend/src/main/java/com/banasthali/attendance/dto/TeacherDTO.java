package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeacherDTO {
    private Long teacherId;
    private Long userId;
    private String name;
    private String email;
    private String department;
    private String phone;
    private String qualification;
    private Integer experienceYears;
}
