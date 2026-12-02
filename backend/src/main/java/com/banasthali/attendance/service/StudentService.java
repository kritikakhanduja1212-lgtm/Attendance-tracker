package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Student;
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
        return toDTO(student);
    }

    public StudentDTO getStudentByRollNo(String rollNo) {
        Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new RuntimeException("Student not found"));
        return toDTO(student);
    }

    public List<StudentDTO> getAllStudents() {
        return studentRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByBranch(String branch) {
        return studentRepository.findByBranch(branch).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByBatch(String batch) {
        return studentRepository.findByBatch(batch).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<StudentDTO> getStudentsByTeacher(Long teacherId) {
        return studentRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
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
        for (int i = 0; i < leaderboard.size(); i++) leaderboard.get(i).put("rank", i + 1);
        return leaderboard.stream().limit(10).collect(Collectors.toList());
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
        return toDTO(studentRepository.save(student));
    }

    public StudentDTO toDTO(Student s) {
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
        return dto;
    }
}
