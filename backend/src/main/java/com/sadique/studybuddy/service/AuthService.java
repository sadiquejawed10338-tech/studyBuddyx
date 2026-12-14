package com.sadique.studybuddy.service;

import com.sadique.studybuddy.dto.AuthResponse;
import com.sadique.studybuddy.dto.LoginRequest;
import com.sadique.studybuddy.dto.RegisterRequest;
import com.sadique.studybuddy.entity.User;
import com.sadique.studybuddy.exception.ConflictException;
import com.sadique.studybuddy.exception.UnauthorizedException;
import com.sadique.studybuddy.repository.UserRepository;
import com.sadique.studybuddy.security.JwtService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public AuthResponse register(RegisterRequest req) {
        String email = normalize(req.email());
        if (users.existsByEmail(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        try {
            User user = users.save(new User(req.name().trim(), email, encoder.encode(req.password())));
            return toResponse(user);
        } catch (DataIntegrityViolationException e) {
            // two simultaneous sign-ups: the unique index on email is the final guard
            throw new ConflictException("An account with this email already exists");
        }
    }

    public AuthResponse login(LoginRequest req) {
        User user = users.findByEmail(normalize(req.email()))
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                // same message for unknown email and wrong password: no account enumeration
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(jwt.generateToken(user), user.getName(), user.getEmail());
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
