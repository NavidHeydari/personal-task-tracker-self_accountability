package com.tasktracker.dto;

import java.time.LocalDate;
import java.util.List;

public class DailyReportDto {

    private LocalDate date;
    private int totalDone;
    private int totalUndone;
    private List<String> doneNames;
    private List<String> undoneNames;

    public DailyReportDto() {}

    public DailyReportDto(LocalDate date, int totalDone, int totalUndone,
                          List<String> doneNames, List<String> undoneNames) {
        this.date = date;
        this.totalDone = totalDone;
        this.totalUndone = totalUndone;
        this.doneNames = doneNames;
        this.undoneNames = undoneNames;
    }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public int getTotalDone() { return totalDone; }
    public void setTotalDone(int totalDone) { this.totalDone = totalDone; }

    public int getTotalUndone() { return totalUndone; }
    public void setTotalUndone(int totalUndone) { this.totalUndone = totalUndone; }

    public List<String> getDoneNames() { return doneNames; }
    public void setDoneNames(List<String> doneNames) { this.doneNames = doneNames; }

    public List<String> getUndoneNames() { return undoneNames; }
    public void setUndoneNames(List<String> undoneNames) { this.undoneNames = undoneNames; }
}
