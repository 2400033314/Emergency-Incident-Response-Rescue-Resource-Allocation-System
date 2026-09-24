package io.mergency.gateway;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/incident")
    public IncidentFallbackResponse incidentFallback() {
        return new IncidentFallbackResponse(
                List.of(
                        new IncidentSummary("INC-FALLBACK-01", "Fallback mode active", "HIGH", "Monitoring", "0 units", "00:00")),
                new ResourceSummary(0, 0, 0, 0),
                "Incident service temporarily unavailable. Showing fallback data."
        );
    }

    @PostMapping("/incident")
    public IncidentFallbackResponse incidentFallbackPost(@RequestBody Object ignored) {
        return incidentFallback();
    }

    public record IncidentFallbackResponse(List<IncidentSummary> incidents, ResourceSummary resources, String message) {}
    public record IncidentSummary(String id, String title, String priority, String status, String units, String elapsed) {}
    public record ResourceSummary(int deployed, int total, int healthyServices, int services) {}
}
