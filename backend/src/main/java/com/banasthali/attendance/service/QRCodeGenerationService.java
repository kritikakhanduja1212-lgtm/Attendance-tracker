package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.QRCodeDTO;
import com.banasthali.attendance.model.QRCode;
import com.banasthali.attendance.repository.QRCodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.HashMap;
import java.util.Map;

@Service
public class QRCodeGenerationService {

    @Autowired
    private QRCodeRepository qrCodeRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Generate a new QR code for attendance marking
     */
    @Transactional
    public QRCodeDTO generateQRCode(Long subjectId, Long teacherId, Integer expiryMinutes) {
        // Generate unique code
        String code = UUID.randomUUID().toString();
        
        // Create QR code entity
        QRCode qrCode = new QRCode();
        qrCode.setCode(code);
        qrCode.setSubjectId(subjectId);
        qrCode.setTeacherId(teacherId);
        qrCode.setCreatedAt(LocalDateTime.now());
        qrCode.setExpiresAt(LocalDateTime.now().plusMinutes(expiryMinutes != null ? expiryMinutes : 15));
        qrCode.setIsActive(true);
        qrCode.setScanCount(0);
        
        QRCode saved = qrCodeRepository.save(qrCode);
        
        // Send notification to students
        notificationService.sendNotification(
            null,
            "QR Code Generated",
            "A new QR code has been generated for attendance marking",
            "QR_GENERATED"
        );
        
        return convertToDTO(saved);
    }

    /**
     * Validate QR code - check if it exists and is not expired
     */
    public boolean validateQRCode(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code).orElse(null);
        
        if (qrCode == null) {
            return false;
        }
        
        // Check if QR code is active
        if (!qrCode.getIsActive()) {
            return false;
        }
        
        // Check if QR code has expired
        if (LocalDateTime.now().isAfter(qrCode.getExpiresAt())) {
            qrCode.setIsActive(false);
            qrCodeRepository.save(qrCode);
            return false;
        }
        
        return true;
    }

    /**
     * Get QR code details
     */
    public QRCodeDTO getQRCodeDetails(Long id) {
        QRCode qrCode = qrCodeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("QR Code not found"));
        return convertToDTO(qrCode);
    }

    /**
     * Get QR code by code string
     */
    public QRCodeDTO getQRCodeByCode(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code)
            .orElseThrow(() -> new RuntimeException("QR Code not found"));
        return convertToDTO(qrCode);
    }

    /**
     * Increment scan count for QR code
     */
    @Transactional
    public void incrementScanCount(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code).orElse(null);
        if (qrCode != null) {
            qrCode.setScanCount(qrCode.getScanCount() + 1);
            qrCodeRepository.save(qrCode);
        }
    }

    /**
     * Deactivate QR code
     */
    @Transactional
    public void deactivateQRCode(Long id) {
        QRCode qrCode = qrCodeRepository.findById(id).orElse(null);
        if (qrCode != null) {
            qrCode.setIsActive(false);
            qrCodeRepository.save(qrCode);
        }
    }

    /**
     * Get QR code payload for scanning
     */
    public Map<String, Object> getQRCodePayload(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code)
            .orElseThrow(() -> new RuntimeException("QR Code not found"));
        
        Map<String, Object> payload = new HashMap<>();
        payload.put("id", qrCode.getQrId());
        payload.put("code", qrCode.getCode());
        payload.put("subjectId", qrCode.getSubjectId());
        payload.put("teacherId", qrCode.getTeacherId());
        payload.put("createdAt", qrCode.getCreatedAt());
        payload.put("expiresAt", qrCode.getExpiresAt());
        payload.put("isActive", qrCode.getIsActive());
        payload.put("scanCount", qrCode.getScanCount());
        payload.put("isExpired", LocalDateTime.now().isAfter(qrCode.getExpiresAt()));
        
        return payload;
    }

    /**
     * Clean up expired QR codes
     */
    @Transactional
    public int cleanupExpiredQRCodes() {
        int count = 0;
        var expiredCodes = qrCodeRepository.findAll().stream()
            .filter(qr -> LocalDateTime.now().isAfter(qr.getExpiresAt()))
            .toList();
        
        for (QRCode qrCode : expiredCodes) {
            qrCode.setIsActive(false);
            qrCodeRepository.save(qrCode);
            count++;
        }
        
        return count;
    }

    private QRCodeDTO convertToDTO(QRCode qrCode) {
        return new QRCodeDTO(
            qrCode.getQrId(),
            qrCode.getCode(),
            qrCode.getSubjectId(),
            qrCode.getTeacherId(),
            qrCode.getCreatedAt(),
            qrCode.getExpiresAt(),
            qrCode.getIsActive(),
            qrCode.getScanCount(),
            LocalDateTime.now().isBefore(qrCode.getExpiresAt())
        );
    }
}
