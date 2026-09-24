package io.mergency.incident;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class IncidentController {
    private final List<Incident> incidents = List.of(
            new Incident("INC-2048", "Northbridge flood response", "CRITICAL", "In response", "12 units", "08:42"),
            new Incident("INC-2047", "East district power outage", "HIGH", "Allocating", "7 units", "14:18"),
            new Incident("INC-2046", "Harbor road collision", "HIGH", "In response", "5 units", "22:06"),
            new Incident("INC-2045", "Westside medical assist", "MEDIUM", "Monitoring", "3 units", "31:50")
    );

    @GetMapping("/incidents")
    public List<Incident> listIncidents() { return incidents; }

    @GetMapping("/resources")
    public ResourceSummary resources() { return new ResourceSummary(27, 41, 12, 12); }

    @PostMapping("/incidents")
    public Incident declareIncident(@RequestBody DeclareIncident request) {
        return new Incident("INC-2049", request.title(), request.priority(), "New", "0 units", "00:00");
    }

    public record Incident(String id, String title, String priority, String status, String units, String elapsed) {}
    public record DeclareIncident(String title, String priority) {}
    public record ResourceSummary(int deployed, int total, int healthyServices, int services) {}
}
