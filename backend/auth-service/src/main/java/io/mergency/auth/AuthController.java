package io.mergency.auth;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final SecretKey SIGNING_KEY = Keys.hmacShaKeyFor("mergency-demo-signing-key-change-me-2026".getBytes());

    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@RequestBody LoginRequest request) {
        if (!"demo@mergency.io".equals(request.email()) || !"mergency-demo".equals(request.password())) {
            return ResponseEntity.status(401).build();
        }
        var now = Instant.now();
        var token = Jwts.builder().subject(request.email()).claim("role", "INCIDENT_COMMANDER")
                .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(28800)))
                .signWith(SIGNING_KEY).compact();
        return ResponseEntity.ok(new TokenResponse(token, "Bearer", 28800));
    }

    @GetMapping("/session")
    public Map<String, String> session() {
        return Map.of("role", "INCIDENT_COMMANDER", "operator", "Command operator", "status", "authenticated");
    }

    public record LoginRequest(String email, String password) {}
    public record TokenResponse(String accessToken, String tokenType, long expiresIn) {}
}
