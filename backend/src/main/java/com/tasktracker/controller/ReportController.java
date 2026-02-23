package com.tasktracker.controller;

import com.tasktracker.dto.DailyReportDto;
import com.tasktracker.model.User;
import com.tasktracker.service.ReportService;
import com.tasktracker.service.UserService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final UserService userService;

    public ReportController(ReportService reportService, UserService userService) {
        this.reportService = reportService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<?> getReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            Authentication auth) {
        if (from.isAfter(to)) {
            return ResponseEntity.badRequest().body(Map.of("error", "'from' must be before 'to'"));
        }
        User user = userService.findByUsername(auth.getName());
        List<DailyReportDto> report = reportService.getReport(user, from, to);
        return ResponseEntity.ok(report);
    }
}
