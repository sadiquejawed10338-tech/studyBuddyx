package com.sadique.studybuddy.security;

import com.sadique.studybuddy.entity.User;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-that-is-definitely-longer-than-32-chars";
    private final User user = new User("Ada", "ada@example.com", "hash");

    @Test
    void validTokenRoundTrips() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        assertEquals(Optional.of("ada@example.com"), jwt.extractEmailIfValid(jwt.generateToken(user)));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        assertEquals(Optional.empty(), jwt.extractEmailIfValid(jwt.generateToken(user) + "x"));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService jwt = new JwtService(SECRET, -1_000);
        assertEquals(Optional.empty(), jwt.extractEmailIfValid(jwt.generateToken(user)));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtService("another-secret-that-is-also-longer-than-32-chars!!", 60_000).generateToken(user);
        assertEquals(Optional.empty(), new JwtService(SECRET, 60_000).extractEmailIfValid(token));
    }
}
