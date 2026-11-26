package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Pqrs;

public interface PqrsRepository extends JpaRepository<Pqrs, Integer> {
    List<Pqrs> findByUsuario_IdUsuario(Integer idUsuario);
}