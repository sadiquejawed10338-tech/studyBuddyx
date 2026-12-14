package com.sadique.studybuddy.repository;

import com.sadique.studybuddy.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    /** Ownership-scoped lookup: prevents users reading each other's chats (IDOR). */
    Optional<Conversation> findByIdAndUserId(Long id, Long userId);
    List<Conversation> findByUserIdOrderByIdDesc(Long userId);
}
