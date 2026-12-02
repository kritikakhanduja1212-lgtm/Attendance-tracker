package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.AuthResponse;
import com.banasthali.attendance.dto.LoginRequest;
import com.banasthali.attendance.dto.RegisterRequest;
import com.banasthali.attendance.model.Parent;
import com.banasthali.attendance.model.Teacher;
import com.banasthali.attendance.repository.ParentRepository;
import com.banasthali.attendance.repository.TeacherRepository;
import com.banasthali.attendance.model.Student;
import com.banasthali.attendance.model.User;
import com.banasthali.attendance.repository.StudentRepository;
import com.banasthali.attendance.repository.UserRepository;
import com.banasthali.attendance.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Check if username exists
        if (userRepository.existsByUsername(request.getUsername())) {
            return new AuthResponse(false, "Username already taken", null, null);
        }

        // Check if email exists
        if (userRepository.existsByEmail(request.getEmail())) {
            return new AuthResponse(false, "Email already registered", null, null);
        }

        // Create user
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        
        try {
            user.setRole(User.Role.valueOf(request.getRole().toUpperCase()));
        } catch (IllegalArgumentException e) {
            return new AuthResponse(false, "Invalid role", null, null);
        }

        user.setIsApproved(true); // Auto-approve for development
        user.setIsActive(true);

        User savedUser = userRepository.save(user);

        // If student, create student record
        if (user.getRole() == User.Role.STUDENT && request.getRollNo() != null) {
            Student student = new Student();
            student.setRollNo(request.getRollNo());
            student.setUser(savedUser);
            student.setName(request.getName());
            student.setBranch(request.getBranch());
            student.setCourse(request.getCourse());
            student.setBatch(request.getBatch());
            student.setSemester(request.getSemester());
            student.setEmail(request.getEmail());
            student.setPhone(request.getPhone());
            studentRepository.save(student);
        }

        // If parent, create parent record linked to student roll no
        if (user.getRole() == User.Role.PARENT) {
            try {
                Parent parent = new Parent();
                parent.setUser(savedUser);
                parent.setParentName(request.getName() != null ? request.getName() : request.getUsername());
                parent.setStudentRollNo(request.getStudentRollNo()); // may be null, admin can link later
                parent.setPhone(request.getPhone());
                parent.setEmail(request.getEmail());
                parent.setRelationship(request.getRelationship());
                parent.setOccupation(request.getOccupation());
                parent.setAddress(request.getAddress());
                parentRepository.save(parent);
            } catch (Exception e) {
                // Parent profile creation failed but user was created
            }
        }

        // If teacher, create teacher record
        if (user.getRole() == User.Role.TEACHER) {
            try {
                Teacher teacher = new Teacher();
                teacher.setTeacherId(savedUser.getUserId());
                teacher.setUser(savedUser);
                teacher.setName(request.getName() != null ? request.getName() : request.getUsername());
                teacher.setEmail(request.getEmail());
                teacher.setDepartment(request.getDepartment());
                if (request.getExperienceYears() != null) teacher.setExperienceYears(request.getExperienceYears());
                if (request.getSemester() != null) teacher.setSemester(request.getSemester());
                teacherRepository.save(teacher);
            } catch (Exception e) {
                // Teacher profile creation failed but user was created
            }
        }

        AuthResponse.UserInfo userInfo = new AuthResponse.UserInfo(
            savedUser.getUserId(),
            savedUser.getUsername(),
            savedUser.getEmail(),
            savedUser.getRole().name(),
            savedUser.getIsApproved()
        );

        return new AuthResponse(true, "Registration successful. Awaiting admin approval.", null, userInfo);
    }

    public AuthResponse login(LoginRequest request) {
        // Find user by email first, then fall back to username
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByUsername(request.getEmail());
        }
        
        if (userOpt.isEmpty()) {
            return new AuthResponse(false, "Invalid email or password", null, null);
        }

        User user = userOpt.get();

        // Check password
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new AuthResponse(false, "Invalid email or password", null, null);
        }

        // Check if user is active
        if (!user.getIsActive()) {
            return new AuthResponse(false, "Your account has been deactivated", null, null);
        }

        // Check role matches
        if (!user.getRole().name().equalsIgnoreCase(request.getRole())) {
            return new AuthResponse(false, "Invalid credentials for this login type", null, null);
        }

        // Generate JWT token
        String token = jwtTokenProvider.generateToken(user.getUsername(), user.getRole().name());

        AuthResponse.UserInfo userInfo = new AuthResponse.UserInfo(
            user.getUserId(),
            user.getUsername(),
            user.getEmail(),
            user.getRole().name(),
            user.getIsApproved()
        );

        return new AuthResponse(true, "Login successful", token, userInfo);
    }

    @Transactional
    public void updateProfile(String token, java.util.Map<String, Object> request) {
        String username = jwtTokenProvider.getUsernameFromToken(token);
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        if (request.containsKey("username") && request.get("username") != null) {
            String newUsername = request.get("username").toString().trim();
            if (!newUsername.isEmpty() && !newUsername.equals(user.getUsername())) {
                if (userRepository.existsByUsername(newUsername))
                    throw new RuntimeException("Username already taken");
                user.setUsername(newUsername);
            }
        }
        if (request.containsKey("email") && request.get("email") != null) {
            String newEmail = request.get("email").toString().trim();
            if (!newEmail.isEmpty() && !newEmail.equals(user.getEmail())) {
                if (userRepository.existsByEmail(newEmail))
                    throw new RuntimeException("Email already registered");
                user.setEmail(newEmail);
            }
        }
        if (request.containsKey("password") && request.get("password") != null) {
            String pw = request.get("password").toString().trim();
            if (!pw.isEmpty()) user.setPassword(passwordEncoder.encode(pw));
        }
        userRepository.save(user);
    }

    public AuthResponse.UserInfo getUserFromToken(String token) {
        try {
            // Extract username from token
            String username = jwtTokenProvider.getUsernameFromToken(token);
            
            if (username == null) {
                return null;
            }
            
            // Get user from database
            Optional<User> userOpt = userRepository.findByUsername(username);
            
            if (userOpt.isEmpty()) {
                return null;
            }
            
            User user = userOpt.get();
            
            return new AuthResponse.UserInfo(
                user.getUserId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.getIsApproved()
            );
        } catch (Exception e) {
            return null;
        }
    }
}
