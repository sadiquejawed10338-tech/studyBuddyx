package com.sadique.studybuddy.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sadique.studybuddy.entity.User;
import com.sadique.studybuddy.exception.ApiError;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory token-bucket rate limiting (Bucket4j).
 *  - /api/auth/**           : 10 requests/min per IP   (slows brute force)
 *  - POST /api/chat, /quiz  : 10 requests/min per user (protects the Gemini free-tier quota)
 *  - everything else        : 120 requests/min per user or IP
 * Runs after JwtAuthFilter so authenticated users are limited by id, not IP.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record Rule(String name, int perMinute) { }

    private static final Rule AUTH = new Rule("auth", 10);
    private static final Rule AI = new Rule("ai", 10);
    private static final Rule GENERAL = new Rule("general", 120);
    private static final int MAX_TRACKED_KEYS = 20_000;

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    private final ObjectMapper mapper;

    public RateLimitFilter(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        if ("OPTIONS".equals(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        Rule rule = ruleFor(request);
        if (buckets.size() > MAX_TRACKED_KEYS) {
            buckets.clear(); // crude memory guard; use Caffeine/Redis in production
        }
        Bucket bucket = buckets.computeIfAbsent(rule.name() + ":" + identify(request), k -> newBucket(rule));
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            response.setHeader("X-RateLimit-Remaining", String.valueOf(probe.getRemainingTokens()));
            chain.doFilter(request, response);
            return;
        }

        long retryAfter = Math.max(1, Duration.ofNanos(probe.getNanosToWaitForRefill()).toSeconds());
        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(retryAfter));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        mapper.writeValue(response.getWriter(),
                new ApiError(429, "Too many requests. Try again in " + retryAfter + " seconds."));
    }

    private Rule ruleFor(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path.startsWith("/api/auth/")) return AUTH;
        if ("POST".equals(request.getMethod()) && (path.equals("/api/chat") || path.equals("/api/quiz"))) return AI;
        return GENERAL;
    }

    private String identify(HttpServletRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User user) {
            return "user-" + user.getId();
        }
        // getRemoteAddr on purpose: X-Forwarded-For is client-controlled unless a trusted proxy sets it
        return "ip-" + request.getRemoteAddr();
    }

    private Bucket newBucket(Rule rule) {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(rule.perMinute())
                        .refillIntervally(rule.perMinute(), Duration.ofMinutes(1))
                        .build())
                .build();
    }
}
