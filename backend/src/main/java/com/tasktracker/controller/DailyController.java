package com.tasktracker.controller;

import com.tasktracker.dto.BulkSaveDto;
import com.tasktracker.dto.StatusUpdateDto;
import com.tasktracker.dto.TaskInstanceDto;
import com.tasktracker.model.User;
import com.tasktracker.service.TaskService;
import com.tasktracker.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/daily")
public class DailyController {

    private final TaskService taskService;
    private final UserService userService;

    public DailyController(TaskService taskService, UserService userService) {
        this.taskService = taskService;
        this.userService = userService;
    }

    @GetMapping("/{date}")
    public List<TaskInstanceDto> getDailyInstances(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication auth) {
        User user = userService.findByUsername(auth.getName());
        return taskService.getDailyInstances(user, date);
    }

    @PutMapping("/instances/{id}")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateDto dto,
            Authentication auth) {
        try {
            User user = userService.findByUsername(auth.getName());
            TaskInstanceDto updated = taskService.updateInstanceStatus(user, id, dto.getStatus());
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{date}/save")
    public ResponseEntity<?> saveDayBulk(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestBody List<@Valid BulkSaveDto> updates,
            Authentication auth) {
        User user = userService.findByUsername(auth.getName());
        for (BulkSaveDto update : updates) {
            taskService.updateInstanceStatus(user, update.getInstanceId(), update.getStatus());
        }
        return ResponseEntity.ok(Map.of("message", "Day saved", "count", updates.size()));
    }
}
