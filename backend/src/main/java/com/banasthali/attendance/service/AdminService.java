package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.TeacherDTO;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.Teacher;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.repository.TeacherRepository;
import com.banasthali.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired private UserRepository userRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private TeacherRepository teacherRepository;
    @Autowired private ParentRepository parentRepository;
    @Autowired private NotificationService notificationService;

    public List<User> getAllUsers() { return userRepository.findAll(); }

    public List<User> getPendingApprovals() {
        return userRepository.findAll().stream().filter(u -> !u.getIsApproved()).collect(Collectors.toList());
    }

    @Transactional
    public void approveUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setIsApproved(true);
        userRepository.save(u);
        notificationService.sendNotification(id, "Account Approved", "Your account has been approved by admin", "USER_APPROVED");
    }

    @Transactional
    public void rejectUser(Long id, String reason) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setIsActive(false);
        userRepository.save(u);
        notificationService.sendNotification(id, "Account Rejected", "Your account has been rejected: " + reason, "USER_REJECTED");
    }

    @Transactional
    public void deactivateUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setIsActive(false);
        userRepository.save(u);
    }

    @Transactional
    public void activateUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setIsActive(true);
        userRepository.save(u);
    }

    @Transactional
    public void deleteUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        // Delete child records first to avoid FK constraint violations
        parentRepository.findByUser_UserId(id).ifPresent(parentRepository::delete);
        studentRepository.findByUser_UserId(id).ifPresent(studentRepository::delete);
        teacherRepository.findByUser_UserId(id).ifPresent(teacherRepository::delete);
        userRepository.delete(u);
    }

    @Transactional
    public void updateUser(Long id, Map<String, Object> req) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        if (req.get("email") != null) u.setEmail(req.get("email").toString());
        if (req.get("username") != null) u.setUsername(req.get("username").toString());
        userRepository.save(u);
        studentRepository.findByUser_UserId(id).ifPresent(s -> {
            if (req.get("name") != null) s.setName(req.get("name").toString());
            if (req.get("email") != null) s.setEmail(req.get("email").toString());
            if (req.get("branch") != null) s.setBranch(req.get("branch").toString());
            if (req.get("course") != null) s.setCourse(req.get("course").toString());
            if (req.get("batch") != null) s.setBatch(req.get("batch").toString());
            if (req.get("phone") != null) s.setPhone(req.get("phone").toString());
            if (req.get("semester") != null) {
                try { s.setSemester(Integer.parseInt(req.get("semester").toString())); } catch (Exception ignored) {}
            }
            studentRepository.save(s);
        });
    }

    public List<StudentDTO> getAllStudents() {
        return studentRepository.findAll().stream().map(this::toStudentDTO).collect(Collectors.toList());
    }

    @Transactional
    public StudentDTO addStudent(StudentDTO dto, Long userId) {
        User u = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Student s = new Student();
        s.setRollNo(dto.getRollNo()); s.setUser(u); s.setName(dto.getName());
        s.setEmail(dto.getEmail()); s.setBranch(dto.getBranch()); s.setCourse(dto.getCourse());
        s.setBatch(dto.getBatch()); s.setSemester(dto.getSemester()); s.setPhone(dto.getPhone());
        return toStudentDTO(studentRepository.save(s));
    }

    public List<TeacherDTO> getAllTeachers() {
        return teacherRepository.findAll().stream().map(this::toTeacherDTO).collect(Collectors.toList());
    }

    @Transactional
    public TeacherDTO addTeacher(TeacherDTO dto, Long userId) {
        User u = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Teacher t = new Teacher();
        t.setTeacherId(userId); t.setUser(u); t.setName(dto.getName());
        t.setEmail(dto.getEmail()); t.setDepartment(dto.getDepartment());
        t.setExperienceYears(dto.getExperienceYears());
        t.setSemester(dto.getSemester());
        return toTeacherDTO(teacherRepository.save(t));
    }

    public int getTotalUsers() { return (int) userRepository.count(); }
    public int getTotalStudents() { return (int) studentRepository.count(); }
    public int getTotalTeachers() { return (int) teacherRepository.count(); }
    public int getPendingApprovalsCount() {
        return (int) userRepository.findAll().stream().filter(u -> !u.getIsApproved()).count();
    }

    public StudentDTO toStudentDTO(Student s) {
        StudentDTO dto = new StudentDTO();
        dto.setRollNo(s.getRollNo());
        dto.setUserId(s.getUser().getUserId());
        dto.setName(s.getName());
        dto.setEmail(s.getEmail());
        dto.setBranch(s.getBranch());
        dto.setCourse(s.getCourse());
        dto.setBatch(s.getBatch());
        dto.setSemester(s.getSemester());
        dto.setPhone(s.getPhone());
        dto.setAttendancePercentage(s.getAttendancePercentage());
        dto.setTotalClasses(s.getTotalClasses());
        dto.setClassesAttended(s.getClassesAttended());
        dto.setIsActive(s.getUser().getIsActive());
        dto.setIsApproved(s.getUser().getIsApproved());
        return dto;
    }

    public TeacherDTO toTeacherDTO(Teacher t) {
        TeacherDTO dto = new TeacherDTO();
        dto.setTeacherId(t.getTeacherId());
        dto.setUserId(t.getUser().getUserId());
        dto.setName(t.getName());
        dto.setEmail(t.getEmail());
        dto.setDepartment(t.getDepartment());
        dto.setExperienceYears(t.getExperienceYears());
        dto.setSemester(t.getSemester());
        dto.setIsActive(t.getUser().getIsActive());
        return dto;
    }
}
