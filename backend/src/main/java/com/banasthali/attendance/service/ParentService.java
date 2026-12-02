package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.dto.AttendanceStatisticsDTO;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class ParentService {

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceService attendanceService;

    public Parent getParentProfile(Long userId) {
        return parentRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Parent not found"));
    }

    public List<StudentDTO> getChildren(Long userId) {
        Parent parent = parentRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Parent not found"));

        List<StudentDTO> children = new ArrayList<>();
        Student student = studentRepository.findByRollNo(parent.getStudentRollNo()).orElse(null);
        if (student != null) {
            children.add(convertToDTO(student));
        }
        return children;
    }

    public StudentDTO getChildProfile(Long userId, String rollNo) {
        Parent parent = parentRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Parent not found"));

        if (!parent.getStudentRollNo().equals(rollNo)) {
            throw new RuntimeException("Unauthorized access");
        }

        Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new RuntimeException("Student not found"));

        return convertToDTO(student);
    }

    public AttendanceStatisticsDTO getChildAttendanceStatistics(Long userId, String rollNo) {
        Parent parent = parentRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Parent not found"));

        if (!parent.getStudentRollNo().equals(rollNo)) {
            throw new RuntimeException("Unauthorized access");
        }

        return attendanceService.getStatistics(rollNo);
    }

    private StudentDTO convertToDTO(Student student) {
        StudentDTO dto = new StudentDTO();
        dto.setRollNo(student.getRollNo());
        dto.setUserId(student.getUser().getUserId());
        dto.setName(student.getName());
        dto.setEmail(student.getEmail());
        dto.setBranch(student.getBranch());
        dto.setCourse(student.getCourse());
        dto.setBatch(student.getBatch());
        dto.setSemester(student.getSemester());
        dto.setPhone(student.getPhone());
        dto.setAttendancePercentage(student.getAttendancePercentage());
        dto.setTotalClasses(student.getTotalClasses());
        dto.setClassesAttended(student.getClassesAttended());
        return dto;
    }
}
