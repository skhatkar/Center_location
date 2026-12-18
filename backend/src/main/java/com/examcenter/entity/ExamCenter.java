package com.examcenter.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "exam_center")
public class ExamCenter {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String centerCode;
    private String name;
    private String type;
    private String address;
    private String district;
    private String state;
    private Double latitude;
    private Double longitude;
    private Integer totalSeats;
    private Integer computers;
    private Integer labs;
    private Integer seatsPerShift;
    private Integer shiftsPerDay;
    private Boolean powerBackup;
    private Boolean generator;
    private Boolean cctv;
    private Boolean biometric;
    private Boolean ups;
    private Integer internetMbps;
    private Boolean accessible;
    private String status;
    private String examName;
    private LocalDate examDate;
    private String slots;
    private Integer registeredCandidates;
    private Integer occupancyPercent;
    private String coordinatorName;
    private String coordinatorPhone;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() { createdAt = updatedAt = LocalDateTime.now(); }
    @PreUpdate
    void onUpdate() { updatedAt = LocalDateTime.now(); }
}