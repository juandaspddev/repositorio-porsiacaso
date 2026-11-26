package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.DireccionUsuario;

public interface DireccionUsuarioRepository extends JpaRepository<DireccionUsuario, Integer> {
    List<DireccionUsuario> findByIdUsuario(Integer idUsuario);
}