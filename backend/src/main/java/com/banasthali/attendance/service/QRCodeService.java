package com.banasthali.attendance.service;

import com.banasthali.attendance.dto.QRCodeDTO;
import com.banasthali.attendance.model.QRCode;
import com.banasthali.attendance.repository.QRCodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class QRCodeService {

    @Autowired
    private QRCodeRepository qrCodeRepository;

    @Transactional
    public QRCodeDTO generateQRCode(Long subjectId, Long teacherId, Integer expiryMinutes) {
        String code = UUID.randomUUID().toString();

        QRCode qrCode = new QRCode();
        qrCode.setCode(code);
        qrCode.setSubjectId(subjectId);
        qrCode.setTeacherId(teacherId);
        qrCode.setCreatedAt(LocalDateTime.now());
        qrCode.setExpiresAt(LocalDateTime.now().plusMinutes(expiryMinutes != null ? expiryMinutes : 15));
        qrCode.setIsUsed(false);
        qrCode.setScanCount(0);

        QRCode saved = qrCodeRepository.save(qrCode);
        return convertToDTO(saved);
    }

    public QRCodeDTO getQRCode(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code)
            .orElseThrow(() -> new RuntimeException("QR Code not found"));
        return convertToDTO(qrCode);
    }

    public QRCodeDTO getQRCodeDetails(Long id) {
        QRCode qrCode = qrCodeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("QR Code not found"));
        return convertToDTO(qrCode);
    }

    public boolean validateQRCode(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code).orElse(null);
        if (qrCode == null) {
            return false;
        }
        return qrCode.isValid();
    }

    @Transactional
    public void incrementScanCount(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code).orElse(null);
        if (qrCode != null) {
            qrCode.setScanCount(qrCode.getScanCount() + 1);
            qrCodeRepository.save(qrCode);
        }
    }

    @Transactional
    public void markQRCodeAsUsed(String code) {
        QRCode qrCode = qrCodeRepository.findByCode(code).orElse(null);
        if (qrCode != null) {
            qrCode.setIsUsed(true);
            qrCodeRepository.save(qrCode);
        }
    }

    private QRCodeDTO convertToDTO(QRCode qrCode) {
        return new QRCodeDTO(
            qrCode.getQrId(),
            qrCode.getCode(),
            qrCode.getSubjectId(),
            qrCode.getTeacherId(),
            qrCode.getCreatedAt(),
            qrCode.getExpiresAt(),
            qrCode.getIsUsed(),
            qrCode.getScanCount(),
            qrCode.isValid()
        );
    }
}
