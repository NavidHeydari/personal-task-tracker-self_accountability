package com.tasktracker.dto;

import com.tasktracker.model.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class TaskDto {

    private Long id;

    @NotBlank
    private String name;

    @NotNull
    private Task.Frequency frequency;

    private boolean active;
    private Integer weekDay;
    private Integer monthDay;
    private LocalDateTime createdAt;

    public TaskDto() {}

    public static TaskDto from(Task task) {
        TaskDto dto = new TaskDto();
        dto.id = task.getId();
        dto.name = task.getName();
        dto.frequency = task.getFrequency();
        dto.active = task.isActive();
        dto.weekDay = task.getWeekDay();
        dto.monthDay = task.getMonthDay();
        dto.createdAt = task.getCreatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Task.Frequency getFrequency() { return frequency; }
    public void setFrequency(Task.Frequency frequency) { this.frequency = frequency; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Integer getWeekDay() { return weekDay; }
    public void setWeekDay(Integer weekDay) { this.weekDay = weekDay; }

    public Integer getMonthDay() { return monthDay; }
    public void setMonthDay(Integer monthDay) { this.monthDay = monthDay; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
