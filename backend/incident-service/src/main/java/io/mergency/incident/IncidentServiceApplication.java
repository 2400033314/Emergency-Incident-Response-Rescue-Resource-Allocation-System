package io.mergency.incident;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import java.util.List;

@SpringBootApplication
@EnableDiscoveryClient
public class IncidentServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(IncidentServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedIncidents(IncidentRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        new IncidentEntity("INC-2048", "Northbridge flood response", "CRITICAL", "In response", "12 units", "08:42"),
                        new IncidentEntity("INC-2047", "East district power outage", "HIGH", "Allocating", "7 units", "14:18"),
                        new IncidentEntity("INC-2046", "Harbor road collision", "HIGH", "In response", "5 units", "22:06"),
                        new IncidentEntity("INC-2045", "Westside medical assist", "MEDIUM", "Monitoring", "3 units", "31:50")));
            }
        };
    }
}
