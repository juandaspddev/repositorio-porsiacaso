package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Integer> {
    List<Producto> findByRestaurante_IdRestaurante(Integer idRestaurante);
    List<Producto> findByRestaurante_IdRestauranteAndEstado(Integer idRestaurante, Boolean estado);
    List<Producto> findByEstadoTrueAndStockGreaterThan(Integer stock);
    List<Producto> findByRestaurante_IdRestauranteAndEstadoTrue(Integer idRestaurante);
}