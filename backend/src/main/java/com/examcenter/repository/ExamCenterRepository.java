package com.examcenter.repository;

import com.examcenter.entity.ExamCenter;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamCenterRepository extends JpaRepository<ExamCenter, Long> {}