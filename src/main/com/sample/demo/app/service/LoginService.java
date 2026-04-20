package com.sample.demo.app.service;

import com.sample.demo.app.model.Login;
import com.sample.demo.app.repository.LoginRespository;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
public class LoginService {

    private final LoginRespository loginRepository;

    public LoginService(LoginRespository loginRepository) {
        this.loginRepository = loginRepository;
    }

    public Login signUp(String username, String password, LocalDate dateOfBirth) {
        if (loginRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username already exists");
        }
        String encodedPassword = encodePassword(password);
        Login login = new Login(username, encodedPassword, dateOfBirth);
        return loginRepository.save(login);
    }

    public Optional<Login> authenticate(String username, String password) {
        String encodedPassword = encodePassword(password);
        return loginRepository.findByUsername(username)
                .filter(login -> login.getPassword().equals(encodedPassword));
    }

    public List<Login> findAllUsers() {
        return loginRepository.findAll();
    }

    public Optional<Login> updatePassword(Long id, String newPassword) {
        return loginRepository.findById(id).map(login -> {
            login.setPassword(encodePassword(newPassword));
            return loginRepository.save(login);
        });
    }

    public boolean deleteUser(Long id) {
        if (!loginRepository.existsById(id)) {
            return false;
        }
        loginRepository.deleteById(id);
        return true;
    }

    public Optional<Login> findByUsername(String username) {
        return loginRepository.findByUsername(username);
    }

    private String encodePassword(String password) {
        return Base64.getEncoder().encodeToString(password.getBytes(StandardCharsets.UTF_8));
    }
}