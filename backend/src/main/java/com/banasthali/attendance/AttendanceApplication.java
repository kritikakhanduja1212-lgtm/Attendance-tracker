package com.banasthali.attendance;

import com.banasthali.attendance.model.User;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.model.Teacher;
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.TeacherRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableJpaAuditing
@org.springframework.scheduling.annotation.EnableScheduling
public class AttendanceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AttendanceApplication.class, args);
        System.out.println("==============================================");
        System.out.println("Attendance Management System API Started");
        System.out.println("Server running on: http://localhost:8080/api");
        System.out.println("==============================================");
    }

    @Bean
    public CommandLineRunner initializeTestData(UserRepository userRepository, StudentRepository studentRepository, ParentRepository parentRepository, TeacherRepository teacherRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            User savedStudent = null;

            // Create Admin 1: Kritika
            if (userRepository.findByEmail("kritika@banasthali.in").isEmpty()) {
                User admin1 = new User();
                admin1.setUsername("kritika");
                admin1.setEmail("kritika@banasthali.in");
                admin1.setPassword(passwordEncoder.encode("123456"));
                admin1.setRole(User.Role.ADMIN);
                admin1.setIsApproved(true);
                admin1.setIsActive(true);
                userRepository.save(admin1);
                System.out.println("✓ Admin 1 created: kritika@banasthali.in / 123456");
            }

            // Create Admin 2: Lakshmi
            if (userRepository.findByEmail("Lakshmi@banasthali.in").isEmpty()) {
                User admin2 = new User();
                admin2.setUsername("lakshmi");
                admin2.setEmail("Lakshmi@banasthali.in");
                admin2.setPassword(passwordEncoder.encode("123456"));
                admin2.setRole(User.Role.ADMIN);
                admin2.setIsApproved(true);
                admin2.setIsActive(true);
                userRepository.save(admin2);
                System.out.println("✓ Admin 2 created: Lakshmi@banasthali.in / 123456");
            }

            if (userRepository.findByEmail("student@banasthali.in").isEmpty()) {
                User student = new User();
                student.setUsername("student1");
                student.setEmail("student@banasthali.in");
                student.setPassword(passwordEncoder.encode("student123"));
                student.setRole(User.Role.STUDENT);
                student.setIsApproved(true);
                student.setIsActive(true);
                savedStudent = userRepository.save(student);
                System.out.println("✓ Test Student user created: student@banasthali.in / student123");
            } else {
                savedStudent = userRepository.findByEmail("student@banasthali.in").get();
            }

            // Create Student record if not exists
            if (savedStudent != null && studentRepository.findByUser_UserId(savedStudent.getUserId()).isEmpty()) {
                Student studentRecord = new Student();
                studentRecord.setRollNo("STU001");
                studentRecord.setUser(savedStudent);
                studentRecord.setName("Test Student");
                studentRecord.setEmail("student@banasthali.in");
                studentRecord.setBranch("Computer Science");
                studentRecord.setCourse("MCA");
                studentRecord.setBatch("2024");
                studentRecord.setSemester(3);
                studentRecord.setPhone("9999999999");
                studentRecord.setTotalClasses(40);
                studentRecord.setClassesAttended(28);
                studentRecord.setAttendancePercentage(new java.math.BigDecimal("70.00"));
                studentRepository.save(studentRecord);
                System.out.println("✓ Test Student record created: Roll No STU001 (70% attendance - below 75% for alert testing)");
            }

            User savedTeacher = null;
            if (userRepository.findByEmail("teacher@banasthali.in").isEmpty()) {
                User teacher = new User();
                teacher.setUsername("teacher1");
                teacher.setEmail("teacher@banasthali.in");
                teacher.setPassword(passwordEncoder.encode("teacher123"));
                teacher.setRole(User.Role.TEACHER);
                teacher.setIsApproved(true);
                teacher.setIsActive(true);
                savedTeacher = userRepository.save(teacher);
                System.out.println("✓ Test Teacher user created: teacher@banasthali.in / teacher123");
            } else {
                savedTeacher = userRepository.findByEmail("teacher@banasthali.in").get();
            }

            // Create Teacher profile if not exists
            if (savedTeacher != null && teacherRepository.findByUser_UserId(savedTeacher.getUserId()).isEmpty()) {
                Teacher teacherRecord = new Teacher();
                teacherRecord.setTeacherId(savedTeacher.getUserId());
                teacherRecord.setUser(savedTeacher);
                teacherRecord.setName("Test Teacher");
                teacherRecord.setEmail("teacher@banasthali.in");
                teacherRecord.setDepartment("Computer Science");
                teacherRecord.setExperienceYears(5);
                teacherRecord.setSemester(3);
                teacherRepository.save(teacherRecord);
                System.out.println("✓ Test Teacher profile created");
            }

            User savedParent = null;
            if (userRepository.findByEmail("parent@test.com").isEmpty()) {
                User parent = new User();
                parent.setUsername("parent1");
                parent.setEmail("parent@test.com");
                parent.setPassword(passwordEncoder.encode("parent123"));
                parent.setRole(User.Role.PARENT);
                parent.setIsApproved(true);
                parent.setIsActive(true);
                savedParent = userRepository.save(parent);
                System.out.println("✓ Test Parent user created: parent@test.com / parent123");
            } else {
                savedParent = userRepository.findByEmail("parent@test.com").get();
            }

            // Create Parent profile linked to STU001 if not exists
            if (savedParent != null && parentRepository.findByUser_UserId(savedParent.getUserId()).isEmpty()) {
                Parent parentRecord = new Parent();
                parentRecord.setUser(savedParent);
                parentRecord.setParentName("Test Parent");
                parentRecord.setEmail("parent@test.com");
                parentRecord.setPhone("7777777777");
                parentRecord.setStudentRollNo("STU001");
                parentRecord.setRelationship("Father");
                parentRecord.setOccupation("Engineer");
                parentRepository.save(parentRecord);
                System.out.println("✓ Test Parent profile created: linked to STU001");
            }
        };
    }
}
