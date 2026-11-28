package io.mergency.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableDiscoveryClient
public class AuthServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDemoAccount(UserAccountRepository repository, PasswordEncoder passwordEncoder) {
        return args -> repository.findById("demo@mergency.io")
                .orElseGet(() -> repository.save(new UserAccount(
                        "demo@mergency.io",
                        "Command operator",
                        passwordEncoder.encode("mergency-demo"),
                        "INCIDENT_COMMANDER",
                        "ACTIVE")));
    }
}
