package io.mergency.incident;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class IncidentController {
    private final IncidentRepository incidentRepository;

    public IncidentController(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    @GetMapping("/incidents")
    public List<Incident> listIncidents() {
        return incidentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/resources")
    public ResourceSummary resources() { return new ResourceSummary(27, 41, 12, 12); }

    @PostMapping("/incidents")
    public Incident declareIncident(@RequestBody DeclareIncident request) {
        var incident = new IncidentEntity("INC-" + (2049 + incidentRepository.count()),
                request.title(), request.priority(), "New", "0 units", "00:00");
        return toResponse(incidentRepository.save(incident));
    }

    private Incident toResponse(IncidentEntity incident) {
        return new Incident(incident.getId(), incident.getTitle(), incident.getPriority(),
                incident.getStatus(), incident.getUnits(), incident.getElapsed());
    }

    public record Incident(String id, String title, String priority, String status, String units, String elapsed) {}
    public record DeclareIncident(String title, String priority) {}
    public record ResourceSummary(int deployed, int total, int healthyServices, int services) {}
}
