package com.sadique.studybuddy.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.sadique.studybuddy.config.GeminiProperties;
import com.sadique.studybuddy.entity.Message;
import com.sadique.studybuddy.exception.AiServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** The only class that knows the Gemini API key. Nothing here is ever sent to the browser. */
@Service
public class GeminiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);

    private static final String SYSTEM_PROMPT =
            "You are StudyBuddy, a concise, accurate study assistant for students. "
                    + "Explain step by step, use short examples, and format answers with markdown.";

    private final RestClient client;
    private final String model;

    public GeminiService(GeminiProperties props, RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(45_000);

        this.model = props.model();
        this.client = builder
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .defaultHeader("x-goog-api-key", props.apiKey())
                .requestFactory(factory)
                .build();
    }

    /** Chat turn: previous messages (oldest first) plus the new user message. */
    public String generate(List<Message> history, String userMessage) {
        List<Map<String, Object>> contents = new ArrayList<>();
        for (Message m : history) {
            contents.add(content(m.getRole().name().toLowerCase(), m.getContent()));
        }
        contents.add(content("user", userMessage));

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", SYSTEM_PROMPT))),
                "contents", contents);
        return call(body);
    }

    /** One-shot prompt that must come back as JSON (used by quiz mode). */
    public String generateJson(String prompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(content("user", prompt)),
                "generationConfig", Map.of("responseMimeType", "application/json"));
        return call(body);
    }

    private String call(Map<String, Object> body) {
        try {
            JsonNode res = client.post()
                    .uri("/models/{model}:generateContent", model)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            String text = res == null ? "" : res.at("/candidates/0/content/parts/0/text").asText("");
            if (text.isBlank()) {
                throw new AiServiceException("The AI could not answer that. Try rephrasing your question.");
            }
            return text;
        } catch (RestClientResponseException e) {
            log.error("Gemini returned HTTP {}: {}", e.getStatusCode().value(), e.getResponseBodyAsString());
            if (e.getStatusCode().value() == 429) {
                throw new AiServiceException("The AI is busy (quota reached). Wait a minute and try again.");
            }
            throw new AiServiceException("The AI service is temporarily unavailable.");
        } catch (RestClientException e) {
            log.error("Could not reach Gemini", e);
            throw new AiServiceException("The AI service is temporarily unavailable.");
        }
    }

    private Map<String, Object> content(String role, String text) {
        return Map.of("role", role, "parts", List.of(Map.of("text", text)));
    }
}
