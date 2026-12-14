package com.sadique.studybuddy.controller;

import com.sadique.studybuddy.dto.UserDto;
import com.sadique.studybuddy.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal User user) {
        return new UserDto(user.getName(), user.getEmail());
    }
}
