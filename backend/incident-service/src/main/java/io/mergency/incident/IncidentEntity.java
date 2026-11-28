package io.mergency.incident;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class IncidentEntity {
    @Id
    private String id;
    private String title;
    private String priority;
    private String status;
    private String units;
    private String elapsed;

    protected IncidentEntity() {
    }

    public IncidentEntity(String id, String title, String priority, String status, String units, String elapsed) {
        this.id = id;
        this.title = title;
        this.priority = priority;
        this.status = status;
        this.units = units;
        this.elapsed = elapsed;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getPriority() { return priority; }
    public String getStatus() { return status; }
    public String getUnits() { return units; }
    public String getElapsed() { return elapsed; }
}
