
package com.starlight.user.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.starlight.user.entity.AppUser;
import com.starlight.user.repository.UserRepository;
import com.starlight.security.JwtService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public UserController(
            UserRepository repo,
            PasswordEncoder encoder,
            JwtService jwtService) {

        this.repo = repo;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody AppUser user) {

        if (repo.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message", "Email already registered"
                    ));
        }

        user.setPassword(encoder.encode(user.getPassword()));
        user.setRole("CUSTOMER");

        AppUser saved = repo.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "userId", saved.getId(),
                        "fullName", saved.getFullName(),
                        "email", saved.getEmail(),
                        "role", saved.getRole(),
                        "message", "Registration successful"
                )
        );
    }

    // USER LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> body) {

        System.out.println("========== LOGIN REQUEST RECEIVED ==========");

        String email = body.get("email");
        String password = body.get("password");

        System.out.println("Email received: " + email);

        if (email == null || password == null) {
            System.out.println("Email or password missing");

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email and password are required")
            );
        }

        AppUser user = repo.findByEmail(email).orElse(null);

        if (user == null) {
            System.out.println("LOGIN FAILED: EMAIL NOT FOUND");

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Email not registered")
            );
        }

        System.out.println("User found in database");
        System.out.println("Stored password hash starts with BCrypt: "
                + user.getPassword().startsWith("$2"));

        if (!encoder.matches(password, user.getPassword())) {
            System.out.println("LOGIN FAILED: PASSWORD DOES NOT MATCH");

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Incorrect password")
            );
        }

        System.out.println("PASSWORD MATCHED");

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole()
        );

        System.out.println("JWT TOKEN GENERATED SUCCESSFULLY");

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful",
                        "userId", user.getId(),
                        "name", user.getFullName(),
                        "email", user.getEmail(),
                        "role", user.getRole(),
                        "token", token
                )
        );
    }

    // GET ALL USERS
    @GetMapping
    public List<AppUser> all() {
        return repo.findAll().stream()
                .map(this::safe)
                .toList();
    }

    // GET USER BY ID
    @GetMapping("/{id}")
    public ResponseEntity<AppUser> get(@PathVariable Long id) {

        return repo.findById(id)
                .map(user -> ResponseEntity.ok(safe(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    // UPDATE USER
    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody AppUser input) {

        return repo.findById(id).map(user -> {

            user.setFullName(input.getFullName());
            user.setEmail(input.getEmail());

            if (input.getPassword() != null
                    && !input.getPassword().isBlank()) {

                user.setPassword(
                        encoder.encode(input.getPassword())
                );
            }

            return ResponseEntity.ok(safe(repo.save(user)));

        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE USER
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {

        if (!repo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repo.deleteById(id);

        return ResponseEntity.ok(
                Map.of("message", "User deleted")
        );
    }

    // HIDE PASSWORD FROM API RESPONSE
    private AppUser safe(AppUser user) {
        user.setPassword(null);
        return user;
    }
}
