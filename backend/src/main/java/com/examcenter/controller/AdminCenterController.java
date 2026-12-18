package com.examcenter.controller;

import com.examcenter.entity.ExamCenter;
import com.examcenter.repository.ExamCenterRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/centers")
public class AdminCenterController {
    private final ExamCenterRepository repo;
    public AdminCenterController(ExamCenterRepository repo) { this.repo = repo; }

    @PostMapping
    public ResponseEntity<ExamCenter> create(@RequestBody ExamCenter c) {
        c.setId(null);
        return ResponseEntity.status(201).body(repo.save(c));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody ExamCenter c) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        c.setId(id);
        return ResponseEntity.ok(repo.save(c));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}