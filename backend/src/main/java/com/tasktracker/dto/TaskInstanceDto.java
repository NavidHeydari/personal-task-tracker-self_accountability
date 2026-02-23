package com.tasktracker.dto;

import com.tasktracker.model.Task;
import com.tasktracker.model.TaskInstance;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskInstanceDto {

    private Long id;
    private Long taskId;
    private String taskName;
    private Task.Frequency frequency;
    private LocalDate date;
    private TaskInstance.Status status;
    private LocalDateTime updatedAt;

    public TaskInstanceDto() {}

    public static TaskInstanceDto from(TaskInstance instance) {
        TaskInstanceDto dto = new TaskInstanceDto();
        dto.id = instance.getId();
        dto.taskId = instance.getTask().getId();
        dto.taskName = instance.getTask().getName();
        dto.frequency = instance.getTask().getFrequency();
        dto.date = instance.getDate();
        dto.status = instance.getStatus();
        dto.updatedAt = instance.getUpdatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }

    public Task.Frequency getFrequency() { return frequency; }
    public void setFrequency(Task.Frequency frequency) { this.frequency = frequency; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public TaskInstance.Status getStatus() { return status; }
    public void setStatus(TaskInstance.Status status) { this.status = status; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
