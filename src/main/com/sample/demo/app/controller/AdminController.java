package com.sample.demo.app.controller;

import com.sample.demo.app.model.Login;
import com.sample.demo.app.service.LoginService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final LoginService loginService;

    public AdminController(LoginService loginService) {
        this.loginService = loginService;
    }

    private boolean isAuthenticated(HttpSession session) {
        return session.getAttribute("username") != null;
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsers(HttpSession session) {
        if (!isAuthenticated(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        List<Login> users = loginService.findAllUsers();
        List<Map<String, Object>> sanitized = users.stream().map(user -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", user.getId());
            map.put("username", user.getUsername());
            map.put("dateOfBirth", user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : "");
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(sanitized);
    }

    @PutMapping("/users/{id}/password")
    public ResponseEntity<?> updateUserPassword(@PathVariable Long id, @RequestBody Map<String, String> request, HttpSession session) {
        if (!isAuthenticated(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        String password = request.get("password");
        if (password == null || password.isEmpty()) {
            return ResponseEntity.badRequest().body("Password must not be empty");
        }
        return loginService.updatePassword(id, password)
                .map(user -> ResponseEntity.ok("Password updated successfully"))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found"));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, HttpSession session) {
        if (!isAuthenticated(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        return loginService.deleteUser(id)
                ? ResponseEntity.ok("User deleted successfully")
                : ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
    }
}
