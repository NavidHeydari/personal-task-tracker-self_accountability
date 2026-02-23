package com.tasktracker.service;

import com.tasktracker.dto.TaskDto;
import com.tasktracker.dto.TaskInstanceDto;
import com.tasktracker.model.Task;
import com.tasktracker.model.TaskInstance;
import com.tasktracker.model.User;
import com.tasktracker.repository.TaskInstanceRepository;
import com.tasktracker.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final TaskInstanceRepository taskInstanceRepository;

    public TaskService(TaskRepository taskRepository, TaskInstanceRepository taskInstanceRepository) {
        this.taskRepository = taskRepository;
        this.taskInstanceRepository = taskInstanceRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskDto> getActiveTasks(User user) {
        return taskRepository.findByUserAndActiveTrue(user)
                .stream()
                .map(TaskDto::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskDto createTask(User user, String name, Task.Frequency frequency) {
        Task task = new Task();
        task.setUser(user);
        task.setName(name);
        task.setFrequency(frequency);
        task.setActive(true);

        LocalDate today = LocalDate.now();
        if (frequency == Task.Frequency.WEEKLY) {
            task.setWeekDay(today.getDayOfWeek().getValue()); // 1=Mon, 7=Sun
        } else if (frequency == Task.Frequency.MONTHLY) {
            task.setMonthDay(today.getDayOfMonth());
        }

        return TaskDto.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(User user, Long taskId) {
        Task task = taskRepository.findByIdAndUser(taskId, user)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        task.setActive(false);
        taskRepository.save(task);

        // Remove future non-DONE instances
        LocalDate today = LocalDate.now();
        List<TaskInstance> futureInstances = taskInstanceRepository
                .findByTaskAndDateAfterAndStatusNot(task, today, TaskInstance.Status.DONE);
        taskInstanceRepository.deleteAll(futureInstances);
    }

    @Transactional
    public List<TaskInstanceDto> getDailyInstances(User user, LocalDate date) {
        // Auto-generate instances for active tasks that match this date
        List<Task> activeTasks = taskRepository.findByUserAndActiveTrue(user);

        for (Task task : activeTasks) {
            if (taskAppearsOnDate(task, date)) {
                taskInstanceRepository.findByTaskAndDate(task, date)
                        .orElseGet(() -> {
                            TaskInstance instance = new TaskInstance();
                            instance.setTask(task);
                            instance.setUser(user);
                            instance.setDate(date);
                            instance.setStatus(TaskInstance.Status.PENDING);
                            return taskInstanceRepository.save(instance);
                        });
            }
        }

        return taskInstanceRepository.findByUserAndDate(user, date)
                .stream()
                .filter(ti -> ti.getTask().isActive() || ti.getStatus() == TaskInstance.Status.DONE)
                .map(TaskInstanceDto::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskInstanceDto updateInstanceStatus(User user, Long instanceId, TaskInstance.Status status) {
        TaskInstance instance = taskInstanceRepository.findByIdAndUser(instanceId, user)
                .orElseThrow(() -> new IllegalArgumentException("Instance not found"));
        instance.setStatus(status);
        return TaskInstanceDto.from(taskInstanceRepository.save(instance));
    }

    private boolean taskAppearsOnDate(Task task, LocalDate date) {
        return switch (task.getFrequency()) {
            case DAILY, HOURLY -> true;
            case WEEKLY -> task.getWeekDay() != null &&
                    task.getWeekDay() == date.getDayOfWeek().getValue();
            case MONTHLY -> task.getMonthDay() != null &&
                    task.getMonthDay() == date.getDayOfMonth();
        };
    }
}
