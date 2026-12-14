package com.sadique.studybuddy.repository;

import com.sadique.studybuddy.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findTop20ByConversationIdOrderByIdDesc(Long conversationId);
    List<Message> findByConversationIdOrderByIdAsc(Long conversationId);

    @Modifying
    @Query("delete from Message m where m.conversation.id = :conversationId")
    void purgeByConversationId(@Param("conversationId") Long conversationId);
}
