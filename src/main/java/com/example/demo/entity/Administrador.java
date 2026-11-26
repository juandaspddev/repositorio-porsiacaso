package com.example.demo.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "administrador")
public class Administrador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_Admin")
    private Integer idAdmin;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_Usuario", nullable = false, unique = true)
    private Usuario usuario;

    @Column(name = "nivelAcceso", nullable = false, length = 50)
    private String nivelAcceso = "Administrador";

    @Column(name = "fechaAsignacion", nullable = false)
    private LocalDate fechaAsignacion;

    @Column(name = "permisosEspeciales", columnDefinition = "TEXT")
    private String permisosEspeciales;

    public Integer getIdAdmin() { return idAdmin; }
    public void setIdAdmin(Integer idAdmin) { this.idAdmin = idAdmin; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public String getNivelAcceso() { return nivelAcceso; }
    public void setNivelAcceso(String nivelAcceso) { this.nivelAcceso = nivelAcceso; }

    public LocalDate getFechaAsignacion() { return fechaAsignacion; }
    public void setFechaAsignacion(LocalDate fechaAsignacion) { this.fechaAsignacion = fechaAsignacion; }

    public String getPermisosEspeciales() { return permisosEspeciales; }
    public void setPermisosEspeciales(String permisosEspeciales) { this.permisosEspeciales = permisosEspeciales; }
}