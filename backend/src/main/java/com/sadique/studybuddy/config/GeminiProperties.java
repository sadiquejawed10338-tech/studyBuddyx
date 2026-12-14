package com.sadique.studybuddy.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/** Fails fast at startup if the key or model is missing. */
@Validated
@ConfigurationProperties(prefix = "gemini")
public record GeminiProperties(@NotBlank String apiKey, @NotBlank String model) {
}
