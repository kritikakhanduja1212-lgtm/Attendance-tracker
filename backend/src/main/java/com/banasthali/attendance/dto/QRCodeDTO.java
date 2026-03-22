package com.banasthali.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QRCodeDTO {
    private Long qrId;
    private String code;
    private Long subjectId;
    private Long teacherId;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private Boolean isUsed;
    private Integer scanCount;
    private Boolean isValid;
}
