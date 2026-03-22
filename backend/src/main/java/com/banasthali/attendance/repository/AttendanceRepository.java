package com.banasthali.attendance.repository;

import com.banasthali.attendance.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    List<Attendance> findByRollNo(String rollNo);
    
    List<Attendance> findByRollNoAndAttendanceDateBetween(
        String rollNo, LocalDate startDate, LocalDate endDate
    );
    
    List<Attendance> findByAttendanceDate(LocalDate date);
    
    List<Attendance> findBySubjectId(Long subjectId);
    
    List<Attendance> findBySubjectIdAndAttendanceDateBetween(
        Long subjectId, LocalDate startDate, LocalDate endDate
    );
    
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.rollNo = :rollNo AND a.status = 'PRESENT'")
    Long countPresentByRollNo(@Param("rollNo") String rollNo);
    
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.rollNo = :rollNo")
    Long countTotalByRollNo(@Param("rollNo") String rollNo);
}
