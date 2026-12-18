package com.examcenter.controller;

import com.examcenter.entity.ExamCenter;
import com.examcenter.repository.ExamCenterRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/centers")
public class PublicCenterController {
    private final ExamCenterRepository repo;
    public PublicCenterController(ExamCenterRepository repo) { this.repo = repo; }

    @GetMapping
    public List<ExamCenter> list(@RequestParam(required = false) String state,
                                 @RequestParam(required = false) String status,
                                 @RequestParam(required = false) String q) {
        return repo.findAll().stream()
            .filter(c -> state == null || state.isBlank() || state.equalsIgnoreCase(c.getState()))
            .filter(c -> status == null || status.isBlank() || status.equalsIgnoreCase(c.getStatus()))
            .filter(c -> q == null || q.isBlank()
                || c.getName().toLowerCase().contains(q.toLowerCase())
                || c.getCenterCode().toLowerCase().contains(q.toLowerCase()))
            .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id) {
        return repo.findById(id).<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        List<ExamCenter> all = repo.findAll();
        long totalSeats = all.stream().mapToLong(ExamCenter::getTotalSeats).sum();
        long active = all.stream().filter(c -> "ACTIVE".equals(c.getStatus())).count();
        long maint = all.stream().filter(c -> "MAINTENANCE".equals(c.getStatus())).count();
        long inact = all.stream().filter(c -> "INACTIVE".equals(c.getStatus())).count();
        double avgOcc = all.stream().mapToInt(ExamCenter::getOccupancyPercent).average().orElse(0);
        long reg = all.stream().mapToLong(ExamCenter::getRegisteredCandidates).sum();
        return Map.of(
            "totalCenters", all.size(),
            "totalSeats", totalSeats,
            "activeCount", active,
            "maintenanceCount", maint,
            "inactiveCount", inact,
            "totalRegisteredCandidates", reg,
            "avgOccupancyPercent", Math.round(avgOcc));
    }
}