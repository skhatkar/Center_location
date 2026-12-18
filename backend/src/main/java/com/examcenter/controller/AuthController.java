package com.examcenter.controller;

import com.examcenter.entity.User;
import com.examcenter.repository.UserRepository;
import com.examcenter.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder enc;
    private final JwtUtil jwt;

    public AuthController(UserRepository users, PasswordEncoder enc, JwtUtil jwt) {
        this.users = users; this.enc = enc; this.jwt = jwt;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        String username = req.get("username");
        String password = req.get("password");
        User user = users.findByUsername(username).orElse(null);
        if (user == null || !enc.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }
        String token = jwt.generate(user.getUsername(), user.getRole());
        return ResponseEntity.ok(Map.of(
            "token", token, "username", user.getUsername(), "role", user.getRole()));
    }
}