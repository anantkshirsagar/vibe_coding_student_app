package com.sample.demo.app.controller;

import com.sample.demo.app.model.Login;
import com.sample.demo.app.model.UserDetails;
import com.sample.demo.app.service.LoginService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpSession;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/login")
public class LoginController {

    private final LoginService loginService;

    public LoginController(LoginService loginService) {
        this.loginService = loginService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@RequestBody UserDetails userDetails) {
        try {
            String username = userDetails.getUsername();
            String password = userDetails.getPassword();
            LocalDate dateOfBirth = LocalDate.parse(userDetails.getDateOfBirth());

            loginService.signUp(username, password, dateOfBirth);
            return ResponseEntity.status(HttpStatus.CREATED).body("User registered successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("An error occurred");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData, HttpSession session) {
        try {
            String username = loginData.get("username");
            String password = loginData.get("password");

            if (loginService.authenticate(username, password).isPresent()) {
                session.setAttribute("username", username);
                Map<String, Object> result = new HashMap<>();
                result.put("authenticated", true);
                result.put("username", username);
                return ResponseEntity.ok(result);
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("An error occurred");
        }
    }

    @GetMapping("/status")
    public Map<String, Object> status(HttpSession session) {
        Map<String, Object> status = new HashMap<>();
        String username = (String) session.getAttribute("username");
        status.put("authenticated", username != null);
        status.put("username", username);
        return status;
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok("Logged out");
    }
}