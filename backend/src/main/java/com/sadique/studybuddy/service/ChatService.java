package com.sadique.studybuddy.service;

import com.sadique.studybuddy.dto.ChatRequest;
import com.sadique.studybuddy.dto.ChatResponse;
import com.sadique.studybuddy.dto.ConversationDto;
import com.sadique.studybuddy.dto.MessageDto;
import com.sadique.studybuddy.entity.Conversation;
import com.sadique.studybuddy.entity.Message;
import com.sadique.studybuddy.entity.Role;
import com.sadique.studybuddy.entity.User;
import com.sadique.studybuddy.exception.ResourceNotFoundException;
import com.sadique.studybuddy.repository.ConversationRepository;
import com.sadique.studybuddy.repository.MessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ChatService {

    private static final int TITLE_MAX = 60;

    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final GeminiService gemini;
    private final TransactionTemplate tx;

    public ChatService(ConversationRepository conversations, MessageRepository messages,
                       GeminiService gemini, TransactionTemplate tx) {
        this.conversations = conversations;
        this.messages = messages;
        this.gemini = gemini;
        this.tx = tx;
    }

    /**
     * The network call to Gemini runs outside any transaction so no DB connection is held while waiting.
     * Nothing is saved unless Gemini answers, so failed calls leave no empty conversations behind.
     */
    public ChatResponse chat(User user, ChatRequest req) {
        final String text = req.message().trim();
        final Conversation existing = req.conversationId() == null ? null : findOwned(user, req.conversationId());

        List<Message> history = new ArrayList<>();
        if (existing != null) {
            history.addAll(messages.findTop20ByConversationIdOrderByIdDesc(existing.getId()));
            Collections.reverse(history);
        }

        String reply = gemini.generate(history, text);

        Conversation conversation = tx.execute(status -> {
            Conversation c = existing != null ? existing : conversations.save(new Conversation(user, titleFrom(text)));
            messages.save(new Message(c, Role.USER, text));
            messages.save(new Message(c, Role.MODEL, reply));
            return c;
        });
        return new ChatResponse(conversation.getId(), reply);
    }

    @Transactional(readOnly = true)
    public List<ConversationDto> list(User user) {
        return conversations.findByUserIdOrderByIdDesc(user.getId()).stream().map(ConversationDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<MessageDto> history(User user, Long conversationId) {
        Conversation c = findOwned(user, conversationId);
        return messages.findByConversationIdOrderByIdAsc(c.getId()).stream().map(MessageDto::from).toList();
    }

    @Transactional
    public void delete(User user, Long conversationId) {
        Conversation c = findOwned(user, conversationId);
        messages.purgeByConversationId(c.getId());
        conversations.delete(c);
    }

    /** 404 (not 403) for other people's conversations, so IDs cannot be probed. */
    private Conversation findOwned(User user, Long id) {
        return conversations.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
    }

    private String titleFrom(String text) {
        String oneLine = text.replaceAll("\\s+", " ");
        return oneLine.length() <= TITLE_MAX ? oneLine : oneLine.substring(0, TITLE_MAX - 1) + "…";
    }
}
