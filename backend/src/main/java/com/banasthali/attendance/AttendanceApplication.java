package com.banasthali.attendance;

import com.banasthali.attendance.model.User;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.crypto.password.PasswordEncoder;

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

    @Bean
    public CommandLineRunner initializeTestData(UserRepository userRepository, StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            User savedStudent = null;

            if (userRepository.findByEmail("admin@test.com").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@test.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(User.Role.ADMIN);
                admin.setIsApproved(true);
                admin.setIsActive(true);
                userRepository.save(admin);
                System.out.println("✓ Test Admin user created: admin@test.com / admin123");
            }

            if (userRepository.findByEmail("student@test.com").isEmpty()) {
                User student = new User();
                student.setUsername("student1");
                student.setEmail("student@test.com");
                student.setPassword(passwordEncoder.encode("student123"));
                student.setRole(User.Role.STUDENT);
                student.setIsApproved(true);
                student.setIsActive(true);
                savedStudent = userRepository.save(student);
                System.out.println("✓ Test Student user created: student@test.com / student123");
            } else {
                savedStudent = userRepository.findByEmail("student@test.com").get();
            }

            // Create Student record if not exists
            if (savedStudent != null && studentRepository.findByUser_UserId(savedStudent.getUserId()).isEmpty()) {
                Student studentRecord = new Student();
                studentRecord.setRollNo("STU001");
                studentRecord.setUser(savedStudent);
                studentRecord.setName("Test Student");
                studentRecord.setEmail("student@test.com");
                studentRecord.setBranch("Computer Science");
                studentRecord.setBatch("2024");
                studentRecord.setSemester(3);
                studentRecord.setPhone("9999999999");
                studentRecord.setTotalClasses(0);
                studentRecord.setClassesAttended(0);
                studentRecord.setAttendancePercentage(java.math.BigDecimal.ZERO);
                studentRepository.save(studentRecord);
                System.out.println("✓ Test Student record created: Roll No STU001");
            }

            if (userRepository.findByEmail("teacher@test.com").isEmpty()) {
                User teacher = new User();
                teacher.setUsername("teacher1");
                teacher.setEmail("teacher@test.com");
                teacher.setPassword(passwordEncoder.encode("teacher123"));
                teacher.setRole(User.Role.TEACHER);
                teacher.setIsApproved(true);
                teacher.setIsActive(true);
                userRepository.save(teacher);
                System.out.println("✓ Test Teacher user created: teacher@test.com / teacher123");
            }

            if (userRepository.findByEmail("parent@test.com").isEmpty()) {
                User parent = new User();
                parent.setUsername("parent1");
                parent.setEmail("parent@test.com");
                parent.setPassword(passwordEncoder.encode("parent123"));
                parent.setRole(User.Role.PARENT);
                parent.setIsApproved(true);
                parent.setIsActive(true);
                userRepository.save(parent);
                System.out.println("✓ Test Parent user created: parent@test.com / parent123");
            }
        };
    }
}
