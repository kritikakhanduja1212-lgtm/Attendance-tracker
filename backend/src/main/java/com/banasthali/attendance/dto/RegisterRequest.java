package com.banasthali.attendance.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    
    @NotBlank(message = "Username is required")
    @Size(min = 1, max = 50, message = "Username must be between 1 and 50 characters")
    private String username;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
    
    @NotBlank(message = "Role is required")
    private String role; // STUDENT, TEACHER, PARENT, ADMIN
    
    // Additional fields for student registration
    private String rollNo;
    private String name;
    private String branch;
    private String batch;
    private Integer semester;
    private String phone;
    private String course;

    // Additional fields for parent registration
    private String studentRollNo;
    private String relationship;
    private String occupation;
    private String address;

    // Additional fields for teacher registration
    private String department;
    private Integer experienceYears;
}
