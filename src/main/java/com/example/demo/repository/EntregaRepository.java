package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Entrega;

public interface EntregaRepository extends JpaRepository<Entrega, Integer> {
    Optional<Entrega> findByPedido_IdPedido(Integer idPedido);
}