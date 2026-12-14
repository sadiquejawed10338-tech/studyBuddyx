package com.sadique.studybuddy.controller;

import com.sadique.studybuddy.dto.QuizQuestion;
import com.sadique.studybuddy.dto.QuizRequest;
import com.sadique.studybuddy.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping
    public List<QuizQuestion> generate(@Valid @RequestBody QuizRequest req) {
        return quizService.generate(req.notes(), req.count());
    }
}
