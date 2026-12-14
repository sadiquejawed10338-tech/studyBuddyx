package com.sadique.studybuddy.dto;

import jakarta.validation.constraints.*;

public record QuizRequest(
        @NotBlank @Size(max = 6000) String notes,
        @Min(3) @Max(10) Integer count) { }
