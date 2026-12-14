package com.sadique.studybuddy.dto;

import jakarta.validation.constraints.*;

public record LoginRequest(
        @NotBlank @Email @Size(max = 120) String email,
        @NotBlank @Size(max = 64) String password) { }
