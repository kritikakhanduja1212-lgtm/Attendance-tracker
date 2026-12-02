package com.banasthali.attendance.repository;

import com.banasthali.attendance.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, String> {
    
    Optional<Student> findByRollNo(String rollNo);
    
    Optional<Student> findByUser_UserId(Long userId);
    
    List<Student> findByBranch(String branch);
    
    List<Student> findByBatch(String batch);
    
    List<Student> findByBranchAndBatch(String branch, String batch);

    List<Student> findByAttendancePercentageLessThan(BigDecimal threshold);
}
