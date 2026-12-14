package com.sadique.studybuddy.dto;

import com.sadique.studybuddy.entity.Message;
import java.time.Instant;

public record MessageDto(String role, String content, Instant createdAt) {
    public static MessageDto from(Message m) {
        return new MessageDto(m.getRole().name(), m.getContent(), m.getCreatedAt());
    }
}
