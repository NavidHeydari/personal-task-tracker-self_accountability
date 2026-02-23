package com.tasktracker.repository;

import com.tasktracker.model.Task;
import com.tasktracker.model.TaskInstance;
import com.tasktracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskInstanceRepository extends JpaRepository<TaskInstance, Long> {

    List<TaskInstance> findByUserAndDate(User user, LocalDate date);

    Optional<TaskInstance> findByTaskAndDate(Task task, LocalDate date);

    Optional<TaskInstance> findByIdAndUser(Long id, User user);

    @Query("SELECT ti FROM TaskInstance ti WHERE ti.user = :user AND ti.date >= :from AND ti.date <= :to ORDER BY ti.date")
    List<TaskInstance> findByUserAndDateRange(
            @Param("user") User user,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    List<TaskInstance> findByTaskAndDateAfterAndStatusNot(Task task, LocalDate date, TaskInstance.Status status);
}
