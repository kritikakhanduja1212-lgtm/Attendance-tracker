package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.AuthResponse;
import com.banasthali.attendance.dto.LoginRequest;
import com.banasthali.attendance.dto.RegisterRequest;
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
            student.setBatch(request.getBatch());
            student.setSemester(request.getSemester());
            student.setEmail(request.getEmail());
            student.setPhone(request.getPhone());
            studentRepository.save(student);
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
        // Find user by username or email
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isEmpty()) {
            // Try finding by email
            userOpt = userRepository.findByEmail(request.getUsername());
        }
        
        if (userOpt.isEmpty()) {
            return new AuthResponse(false, "Invalid username or password", null, null);
        }

        User user = userOpt.get();

        // Check password
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new AuthResponse(false, "Invalid username or password", null, null);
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
