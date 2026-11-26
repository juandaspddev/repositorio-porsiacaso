package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Calificacion;

public interface CalificacionRepository extends JpaRepository<Calificacion, Integer> {
    List<Calificacion> findByPedido_Restaurante_IdRestaurante(Integer idRestaurante);
    List<Calificacion> findByPedido_IdPedido(Integer idPedido);
}