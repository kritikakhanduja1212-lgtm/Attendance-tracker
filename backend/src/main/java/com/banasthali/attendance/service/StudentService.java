package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AttendanceService attendanceService;

    public StudentDTO getStudentProfile(Long userId) {
        Student student = studentRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Student not found"));
        return convertToDTO(student);
    }

    public StudentDTO getStudentByRollNo(String rollNo) {
        Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new RuntimeException("Student not found"));
        return convertToDTO(student);
    }

    public List<StudentDTO> getAllStudents() {
        List<Student> students = studentRepository.findAll();
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByBranch(String branch) {
        List<Student> students = studentRepository.findByBranch(branch);
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByBatch(String batch) {
        List<Student> students = studentRepository.findByBatch(batch);
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByTeacher(Long teacherId) {
        // Placeholder implementation - would need to query by teacher's assigned classes
        List<Student> students = studentRepository.findAll();
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getPerformanceBySubject(Long subjectId) {
        List<Map<String, Object>> performance = new java.util.ArrayList<>();
        // Placeholder implementation
        return performance;
    }

    public List<Map<String, Object>> getLeaderboard() {
        List<Student> students = studentRepository.findAll();
        List<Map<String, Object>> leaderboard = new java.util.ArrayList<>();
        for (Student s : students) {
            Map<String, Object> entry = new java.util.HashMap<>();
            entry.put("name", s.getName());
            entry.put("rollNo", s.getRollNo());
            double pct = s.getAttendancePercentage() != null ? s.getAttendancePercentage().doubleValue() : 0.0;
            entry.put("percentage", pct);
            entry.put("classes", s.getTotalClasses() != null ? s.getTotalClasses() : 0);
            leaderboard.add(entry);
        }
        leaderboard.sort((a, b) -> Double.compare((double) b.get("percentage"), (double) a.get("percentage")));
        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).put("rank", i + 1);
        }
        return leaderboard.stream().limit(10).collect(java.util.stream.Collectors.toList());
    }

    public AttendanceStatisticsDTO getStudentAttendanceStatistics(String rollNo) {
        return attendanceService.getStatistics(rollNo);
    }

    @Transactional
    public StudentDTO updateStudentProfile(String rollNo, StudentDTO dto) {
        Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new RuntimeException("Student not found"));

        if (dto.getName() != null) student.setName(dto.getName());
        if (dto.getEmail() != null) student.setEmail(dto.getEmail());
        if (dto.getPhone() != null) student.setPhone(dto.getPhone());

        Student updated = studentRepository.save(student);
        return convertToDTO(updated);
    }

    private StudentDTO convertToDTO(Student student) {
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
}
