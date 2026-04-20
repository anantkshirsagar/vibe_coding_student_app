package com.sample.demo.app.repository;

import com.sample.demo.app.model.Login;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LoginRespository extends JpaRepository<Login, Long> {
    boolean existsByUsername(String username);
    Optional<Login> findByUsername(String username);
}