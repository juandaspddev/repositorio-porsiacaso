package com.example.demo.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.DireccionUsuario;
import com.example.demo.repository.DireccionUsuarioRepository;

@RestController
@RequestMapping("/api/direcciones")
@CrossOrigin(origins = "*")
public class DireccionController {

    private final DireccionUsuarioRepository direccionRepo;

    public DireccionController(DireccionUsuarioRepository direccionRepo) {
        this.direccionRepo = direccionRepo;
    }

    @GetMapping("/usuario/{idUsuario}")
    public ResponseEntity<List<DireccionUsuario>> listarPorUsuario(@PathVariable Integer idUsuario) {
        return ResponseEntity.ok(direccionRepo.findByIdUsuario(idUsuario));
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody DireccionUsuario nueva) {
        if (nueva.getIdUsuario() == null || nueva.getTitulo() == null || nueva.getDetalle() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Faltan datos obligatorios"));
        }
        if (nueva.getCiudad() == null || nueva.getCiudad().isBlank()) {
            nueva.setCiudad("Bogotá");
        }
        if (nueva.getIcono() == null || nueva.getIcono().isBlank()) {
            nueva.setIcono("fa-location-dot section-icon-orange");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(direccionRepo.save(nueva));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Integer id, @RequestBody DireccionUsuario datos) {
        Optional<DireccionUsuario> opt = direccionRepo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Dirección no encontrada"));
        }
        DireccionUsuario dir = opt.get();
        if (datos.getTitulo() != null && !datos.getTitulo().isBlank()) {
            dir.setTitulo(datos.getTitulo().trim());
        }
        if (datos.getDetalle() != null && !datos.getDetalle().isBlank()) {
            dir.setDetalle(datos.getDetalle().trim());
        }
        if (datos.getCiudad() != null && !datos.getCiudad().isBlank()) {
            dir.setCiudad(datos.getCiudad().trim());
        }
        return ResponseEntity.ok(direccionRepo.save(dir));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Integer id) {
        if (!direccionRepo.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Dirección no encontrada"));
        }
        direccionRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("mensaje", "Dirección eliminada"));
    }
}