package com.tasktracker.service;

import com.tasktracker.dto.DailyReportDto;
import com.tasktracker.model.TaskInstance;
import com.tasktracker.model.User;
import com.tasktracker.repository.TaskInstanceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final TaskInstanceRepository taskInstanceRepository;

    public ReportService(TaskInstanceRepository taskInstanceRepository) {
        this.taskInstanceRepository = taskInstanceRepository;
    }

    @Transactional(readOnly = true)
    public List<DailyReportDto> getReport(User user, LocalDate from, LocalDate to) {
        List<TaskInstance> instances = taskInstanceRepository.findByUserAndDateRange(user, from, to);

        Map<LocalDate, List<TaskInstance>> byDate = instances.stream()
                .collect(Collectors.groupingBy(TaskInstance::getDate, LinkedHashMap::new, Collectors.toList()));

        List<DailyReportDto> report = new ArrayList<>();
        for (Map.Entry<LocalDate, List<TaskInstance>> entry : byDate.entrySet()) {
            LocalDate date = entry.getKey();
            List<TaskInstance> dayInstances = entry.getValue();

            List<String> doneNames = dayInstances.stream()
                    .filter(ti -> ti.getStatus() == TaskInstance.Status.DONE)
                    .map(ti -> ti.getTask().getName())
                    .collect(Collectors.toList());

            List<String> undoneNames = dayInstances.stream()
                    .filter(ti -> ti.getStatus() == TaskInstance.Status.PENDING ||
                                  ti.getStatus() == TaskInstance.Status.IN_PROGRESS)
                    .map(ti -> ti.getTask().getName())
                    .collect(Collectors.toList());

            report.add(new DailyReportDto(date, doneNames.size(), undoneNames.size(), doneNames, undoneNames));
        }

        return report;
    }
}
