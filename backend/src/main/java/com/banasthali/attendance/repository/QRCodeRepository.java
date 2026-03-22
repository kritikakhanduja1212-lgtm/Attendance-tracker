package com.banasthali.attendance.repository;

import com.banasthali.attendance.model.QRCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface QRCodeRepository extends JpaRepository<QRCode, Long> {
    Optional<QRCode> findByCode(String code);
    List<QRCode> findBySubjectId(Long subjectId);
    List<QRCode> findByTeacherId(Long teacherId);
    List<QRCode> findByExpiresAtBefore(LocalDateTime dateTime);
    List<QRCode> findByIsUsedFalse();
}
