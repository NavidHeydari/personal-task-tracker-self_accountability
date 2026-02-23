package com.tasktracker.dto;

import com.tasktracker.model.TaskInstance;
import jakarta.validation.constraints.NotNull;

public class BulkSaveDto {

    @NotNull
    private Long instanceId;

    @NotNull
    private TaskInstance.Status status;

    public Long getInstanceId() { return instanceId; }
    public void setInstanceId(Long instanceId) { this.instanceId = instanceId; }

    public TaskInstance.Status getStatus() { return status; }
    public void setStatus(TaskInstance.Status status) { this.status = status; }
}
