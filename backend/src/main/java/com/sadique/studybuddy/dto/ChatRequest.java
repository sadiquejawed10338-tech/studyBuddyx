package com.sadique.studybuddy.dto;

import jakarta.validation.constraints.*;

/** conversationId == null starts a new conversation. */
public record ChatRequest(
        @NotBlank @Size(max = 2000) String message,
        Long conversationId) { }
