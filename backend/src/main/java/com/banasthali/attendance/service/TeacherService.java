package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.TeacherDTO;
import com.banasthali.attendance.dto.StudentDTO;
import com.banasthali.attendance.model.Teacher;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.TeacherRepository;
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TeacherService {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    public TeacherDTO getTeacherProfile(Long userId) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));
        return convertToDTO(teacher);
    }

    public List<TeacherDTO> getAllTeachers() {
        List<Teacher> teachers = teacherRepository.findAll();
        return teachers.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public TeacherDTO createTeacher(TeacherDTO dto, Long userId) {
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
        return convertToDTO(saved);
    }

    @Transactional
    public TeacherDTO updateTeacherProfile(Long userId, TeacherDTO dto) {
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (dto.getName() != null) teacher.setName(dto.getName());
        if (dto.getEmail() != null) teacher.setEmail(dto.getEmail());
        if (dto.getPhone() != null) teacher.setPhone(dto.getPhone());
        if (dto.getDepartment() != null) teacher.setDepartment(dto.getDepartment());
        if (dto.getQualification() != null) teacher.setQualification(dto.getQualification());
        if (dto.getExperienceYears() != null) teacher.setExperienceYears(dto.getExperienceYears());

        Teacher updated = teacherRepository.save(teacher);
        return convertToDTO(updated);
    }

    public List<Map<String, Object>> getAssignedSubjects(Long teacherId) {
        List<Map<String, Object>> subjects = new java.util.ArrayList<>();
        // Placeholder implementation
        return subjects;
    }

    private TeacherDTO convertToDTO(Teacher teacher) {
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
