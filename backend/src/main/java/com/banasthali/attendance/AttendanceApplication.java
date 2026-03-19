package com.banasthali.attendance;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class AttendanceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AttendanceApplication.class, args);
        System.out.println("==============================================");
        System.out.println("Attendance Management System API Started");
        System.out.println("Server running on: http://localhost:8080/api");
        System.out.println("==============================================");
    }
}
