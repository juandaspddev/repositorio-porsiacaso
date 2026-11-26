package com.example.demo.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Usuario;
import com.example.demo.repository.UsuarioRepository;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioRepository usuarioRepo;

    public UsuarioController(UsuarioRepository usuarioRepo) {
        this.usuarioRepo = usuarioRepo;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerUsuario(@PathVariable Integer id) {
        Optional<Usuario> opt = usuarioRepo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Usuario no encontrado"));
        }
        return ResponseEntity.ok(opt.get());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarUsuario(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> body,
            HttpSession session) {

        Optional<Usuario> opt = usuarioRepo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Usuario no encontrado"));
        }

        Usuario u = opt.get();

        if (body.get("nombre") != null) {
            String nombreCompleto = body.get("nombre").toString().trim();
            if (!nombreCompleto.isBlank()) {
                String[] partes = nombreCompleto.split("\\s+", 2);
                u.setNombre(partes[0]);
                u.setApellido(partes.length > 1 ? partes[1] : "");
            }
        }

        if (body.get("apellido") != null) {
            u.setApellido(body.get("apellido").toString().trim());
        }

        if (body.get("correo") != null) {
            String correo = body.get("correo").toString().trim().toLowerCase();
            if (!correo.isBlank()) {
                u.setCorreo(correo);
            }
        }

        if (body.get("telefono") != null) {
            u.setTelefono(body.get("telefono").toString().trim());
        }

        Usuario actualizado = usuarioRepo.save(u);
        session.setAttribute("usuarioActual", actualizado);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Perfil actualizado correctamente");
        respuesta.put("usuario", actualizado);

        return ResponseEntity.ok(respuesta);
    }
}