package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.TeacherDTO;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.Teacher;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.repository.TeacherRepository;
import com.banasthali.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationService notificationService;

    // User Management
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getPendingApprovals() {
        return userRepository.findAll().stream()
            .filter(u -> !u.getIsApproved())
            .collect(Collectors.toList());
    }

    @Transactional
    public void approveUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsApproved(true);
        userRepository.save(user);

        notificationService.sendNotification(
            userId,
            "Account Approved",
            "Your account has been approved by admin",
            "USER_APPROVED"
        );
    }

    @Transactional
    public void rejectUser(Long userId, String reason) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(false);
        userRepository.save(user);

        notificationService.sendNotification(
            userId,
            "Account Rejected",
            "Your account has been rejected: " + reason,
            "USER_REJECTED"
        );
    }

    @Transactional
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(false);
        userRepository.save(user);
    }

    @Transactional
    public void activateUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(true);
        userRepository.save(user);
    }

    // Student Management
    public List<StudentDTO> getAllStudents() {
        return studentRepository.findAll().stream()
            .map(this::convertStudentToDTO)
            .collect(Collectors.toList());
    }

    @Transactional
    public StudentDTO addStudent(StudentDTO dto, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Student student = new Student();
        student.setRollNo(dto.getRollNo());
        student.setUser(user);
        student.setName(dto.getName());
        student.setEmail(dto.getEmail());
        student.setBranch(dto.getBranch());
        student.setBatch(dto.getBatch());
        student.setSemester(dto.getSemester());
        student.setPhone(dto.getPhone());

        Student saved = studentRepository.save(student);
        return convertStudentToDTO(saved);
    }

    @Transactional
    public void removeStudent(String rollNo) {
        Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new RuntimeException("Student not found"));
        studentRepository.delete(student);
    }

    // Teacher Management
    public List<TeacherDTO> getAllTeachers() {
        return teacherRepository.findAll().stream()
            .map(this::convertTeacherToDTO)
            .collect(Collectors.toList());
    }

    @Transactional
    public TeacherDTO addTeacher(TeacherDTO dto, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Teacher teacher = new Teacher();
        teacher.setTeacherId(userId);
        teacher.setUser(user);
        teacher.setName(dto.getName());
        teacher.setEmail(dto.getEmail());
        teacher.setDepartment(dto.getDepartment());
        teacher.setPhone(dto.getPhone());
        teacher.setQualification(dto.getQualification());
        teacher.setExperienceYears(dto.getExperienceYears());

        Teacher saved = teacherRepository.save(teacher);
        return convertTeacherToDTO(saved);
    }

    @Transactional
    public void removeTeacher(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));
        teacherRepository.delete(teacher);
    }

    // Statistics
    public int getTotalUsers() {
        return (int) userRepository.count();
    }

    public int getTotalStudents() {
        return (int) studentRepository.count();
    }

    public int getTotalTeachers() {
        return (int) teacherRepository.count();
    }

    public int getPendingApprovalsCount() {
        return (int) userRepository.findAll().stream()
            .filter(u -> !u.getIsApproved())
            .count();
    }

    private StudentDTO convertStudentToDTO(Student student) {
        return new StudentDTO(
            student.getRollNo(),
            student.getUser().getUserId(),
            student.getName(),
            student.getEmail(),
            student.getBranch(),
            student.getBatch(),
            student.getSemester(),
            student.getPhone(),
            student.getAttendancePercentage(),
            student.getTotalClasses(),
            student.getClassesAttended()
        );
    }

    private TeacherDTO convertTeacherToDTO(Teacher teacher) {
        return new TeacherDTO(
            teacher.getTeacherId(),
            teacher.getUser().getUserId(),
            teacher.getName(),
            teacher.getEmail(),
            teacher.getDepartment(),
            teacher.getPhone(),
            teacher.getQualification(),
            teacher.getExperienceYears()
        );
    }
}
