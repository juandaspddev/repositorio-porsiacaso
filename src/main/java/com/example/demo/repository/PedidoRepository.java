package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {
    List<Pedido> findByCliente_IdCliente(Integer idCliente);
    List<Pedido> findByCliente_IdClienteOrderByFechaPedidoDesc(Integer idCliente);
    List<Pedido> findByRestaurante_IdRestaurante(Integer idRestaurante);
    List<Pedido> findByEstado(String estado);
}