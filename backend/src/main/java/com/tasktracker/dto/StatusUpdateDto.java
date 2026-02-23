package com.tasktracker.dto;

import com.tasktracker.model.TaskInstance;
import jakarta.validation.constraints.NotNull;

public class StatusUpdateDto {

    @NotNull
    private TaskInstance.Status status;

    public TaskInstance.Status getStatus() { return status; }
    public void setStatus(TaskInstance.Status status) { this.status = status; }
}
