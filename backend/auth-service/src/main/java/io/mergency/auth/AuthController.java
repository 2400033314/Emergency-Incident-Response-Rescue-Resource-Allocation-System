package io.mergency.auth;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final SecretKey signingKey;
    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            UserAccountRepository userAccountRepository,
            PasswordEncoder passwordEncoder,
            @Value("${JWT_SECRET}") String jwtSecret) {
        this.userAccountRepository = userAccountRepository;
        this.passwordEncoder = passwordEncoder;
        this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(@Valid @RequestBody RegistrationRequest request) {
        var email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userAccountRepository.existsById(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new RegistrationResponse("An account with this email already exists."));
        }

        var account = new UserAccount(
                email,
                request.name().trim(),
                passwordEncoder.encode(request.password()),
                "OPERATOR",
                "ACTIVE");
        userAccountRepository.save(account);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RegistrationResponse("Account created successfully. You can now sign in."));
    }

    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@RequestBody LoginRequest request) {
        var email = request.email() == null ? "" : request.email().trim().toLowerCase(Locale.ROOT);
        var account = userAccountRepository.findById(email).orElse(null);
        if (account == null || !passwordMatches(account.getPassword(), request.password())) {
            return ResponseEntity.status(401).build();
        }
        if ("PENDING".equals(account.getStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        var now = Instant.now();
        var token = Jwts.builder().subject(email).claim("role", account.getRole())
                .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(28800)))
                .signWith(signingKey).compact();
        return ResponseEntity.ok(new TokenResponse(token, "Bearer", 28800));
    }

    private boolean passwordMatches(String storedPassword, String suppliedPassword) {
        if (storedPassword == null || suppliedPassword == null) {
            return false;
        }
        return storedPassword.startsWith("$2a$")
                || storedPassword.startsWith("$2b$")
                || storedPassword.startsWith("$2y$")
                ? passwordEncoder.matches(suppliedPassword, storedPassword)
                : storedPassword.equals(suppliedPassword);
    }

    @GetMapping("/session")
    public Map<String, String> session() {
        return Map.of("role", "INCIDENT_COMMANDER", "operator", "Command operator", "status", "authenticated");
    }

    public record LoginRequest(String email, String password) {}
    public record RegistrationRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {}
    public record RegistrationResponse(String message) {}
    public record TokenResponse(String accessToken, String tokenType, long expiresIn) {}
}
