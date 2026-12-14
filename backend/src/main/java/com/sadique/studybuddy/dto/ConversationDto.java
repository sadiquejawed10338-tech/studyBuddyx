package com.sadique.studybuddy.dto;

import com.sadique.studybuddy.entity.Conversation;
import java.time.Instant;

public record ConversationDto(Long id, String title, Instant createdAt) {
    public static ConversationDto from(Conversation c) {
        return new ConversationDto(c.getId(), c.getTitle(), c.getCreatedAt());
    }
}
