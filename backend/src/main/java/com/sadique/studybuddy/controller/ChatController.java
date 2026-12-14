package com.sadique.studybuddy.controller;

import com.sadique.studybuddy.dto.ChatRequest;
import com.sadique.studybuddy.dto.ChatResponse;
import com.sadique.studybuddy.dto.ConversationDto;
import com.sadique.studybuddy.dto.MessageDto;
import com.sadique.studybuddy.entity.User;
import com.sadique.studybuddy.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ChatResponse chat(@AuthenticationPrincipal User user, @Valid @RequestBody ChatRequest req) {
        return chatService.chat(user, req);
    }

    @GetMapping("/conversations")
    public List<ConversationDto> list(@AuthenticationPrincipal User user) {
        return chatService.list(user);
    }

    @GetMapping("/conversations/{id}")
    public List<MessageDto> history(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return chatService.history(user, id);
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        chatService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
