package com.banasthali.attendance.repository;

import com.banasthali.attendance.model.Parent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParentRepository extends JpaRepository<Parent, Long> {
    Optional<Parent> findByUser_UserId(Long userId);
    Optional<Parent> findByStudentRollNo(String rollNo);
    List<Parent> findAllByStudentRollNo(String rollNo);
}
