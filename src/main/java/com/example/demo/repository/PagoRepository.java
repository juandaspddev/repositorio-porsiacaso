package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Pago;

public interface PagoRepository extends JpaRepository<Pago, Integer> {
    Optional<Pago> findByPedido_IdPedido(Integer idPedido);
}