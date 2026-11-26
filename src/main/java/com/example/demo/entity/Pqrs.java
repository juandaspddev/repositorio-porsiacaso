package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "pqrs")
public class Pqrs {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_Reclamo")
    private Integer idReclamo;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_Usuario", nullable = false)
    private Usuario usuario;

    @Column(name = "descripcion", nullable = false, columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "fechaReclamo", nullable = false, insertable = false, updatable = false)
    private LocalDateTime fechaReclamo;

    @Column(name = "estado", nullable = false, length = 40)
    private String estado = "Pendiente";

    @Column(name = "tipoReclamo", nullable = false, length = 50)
    private String tipoReclamo;

    @Column(name = "respuesta", columnDefinition = "TEXT")
    private String respuesta;

    public Integer getIdReclamo() { return idReclamo; }
    public void setIdReclamo(Integer idReclamo) { this.idReclamo = idReclamo; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public LocalDateTime getFechaReclamo() { return fechaReclamo; }
    public void setFechaReclamo(LocalDateTime fechaReclamo) { this.fechaReclamo = fechaReclamo; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getTipoReclamo() { return tipoReclamo; }
    public void setTipoReclamo(String tipoReclamo) { this.tipoReclamo = tipoReclamo; }

    public String getRespuesta() { return respuesta; }
    public void setRespuesta(String respuesta) { this.respuesta = respuesta; }
}