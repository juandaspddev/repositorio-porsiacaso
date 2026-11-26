package com.example.demo.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Administrador;
import com.example.demo.entity.Cliente;
import com.example.demo.entity.Repartidor;
import com.example.demo.entity.Rol;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.AdministradorRepository;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.RepartidorRepository;
import com.example.demo.repository.RolRepository;
import com.example.demo.repository.UsuarioRepository;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UsuarioRepository usuarioRepo;
    private final RolRepository rolRepo;
    private final ClienteRepository clienteRepo;
    private final RepartidorRepository repartidorRepo;
    private final AdministradorRepository adminRepo;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthController(UsuarioRepository usuarioRepo, RolRepository rolRepo,
                          ClienteRepository clienteRepo, RepartidorRepository repartidorRepo,
                          AdministradorRepository adminRepo) {
        this.usuarioRepo = usuarioRepo;
        this.rolRepo = rolRepo;
        this.clienteRepo = clienteRepo;
        this.repartidorRepo = repartidorRepo;
        this.adminRepo = adminRepo;
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@RequestBody Map<String, Object> body, HttpSession session) {
        String correoRaw = body.get("correo") != null ? body.get("correo").toString() : "";
        String correo = correoRaw.trim().toLowerCase();
        String contrasena = body.get("contrasena") != null ? body.get("contrasena").toString() : "";

        if (correo.isBlank() || contrasena.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Correo y contraseña obligatorios"));
        }
        if (usuarioRepo.existsByCorreo(correo)) {
            return ResponseEntity.badRequest().body(Map.of("error", "El correo ya está registrado"));
        }

        Integer idRol = body.get("idRol") != null ? Integer.parseInt(body.get("idRol").toString()) : 2;
        Rol rol = rolRepo.findById(idRol)
                .orElseThrow(() -> new RuntimeException("Rol no encontrado"));

        Usuario u = new Usuario();
        u.setRol(rol);
        u.setNombre(body.get("nombre") != null ? body.get("nombre").toString().trim() : "");
        u.setApellido(body.get("apellido") != null ? body.get("apellido").toString().trim() : "");
        u.setCorreo(correo);
        u.setTelefono(body.get("telefono") != null ? body.get("telefono").toString().trim() : "");
        u.setContrasena(passwordEncoder.encode(contrasena));
        u.setEstado(true);

        Usuario guardado = usuarioRepo.save(u);
        session.setAttribute("usuarioActual", guardado);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Usuario registrado exitosamente");
        respuesta.put("usuario", guardado);

        if (idRol == 1) {
            Administrador admin = new Administrador();
            admin.setUsuario(guardado);
            admin.setFechaAsignacion(LocalDate.now());
            Administrador adminGuardado = adminRepo.save(admin);
            respuesta.put("idAdmin", adminGuardado.getIdAdmin());
        } else if (idRol == 2) {
            Cliente cliente = new Cliente();
            cliente.setUsuario(guardado);
            cliente.setPreferencias(body.getOrDefault("preferencias", "").toString());
            Cliente clienteGuardado = clienteRepo.save(cliente);
            respuesta.put("idCliente", clienteGuardado.getIdCliente());
        } else if (idRol == 3) {
            Repartidor repartidor = new Repartidor();
            repartidor.setUsuario(guardado);
            Repartidor repartidorGuardado = repartidorRepo.save(repartidor);
            respuesta.put("idRepartidor", repartidorGuardado.getIdRepartidor());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciales, HttpSession session) {
        String correo = credenciales.get("correo") != null ? credenciales.get("correo").trim().toLowerCase() : "";
        String contrasena = credenciales.get("contrasena") != null ? credenciales.get("contrasena") : "";

        Optional<Usuario> optUsuario = usuarioRepo.findByCorreo(correo);
        if (optUsuario.isEmpty() || Boolean.FALSE.equals(optUsuario.get().getEstado())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciales inválidas o usuario inactivo"));
        }

        Usuario u = optUsuario.get();
        String hashGuardado = u.getContrasena();
        boolean coincide = hashGuardado != null && (
                hashGuardado.startsWith("$2a$") || hashGuardado.startsWith("$2b$")
                        ? passwordEncoder.matches(contrasena, hashGuardado)
                        : hashGuardado.equals(contrasena)
        );

        if (!coincide) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Contraseña incorrecta"));
        }

        session.setAttribute("usuarioActual", u);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Login exitoso");
        respuesta.put("usuario", u);

        clienteRepo.findByUsuario_IdUsuario(u.getIdUsuario())
                .ifPresent(c -> respuesta.put("idCliente", c.getIdCliente()));
        repartidorRepo.findByUsuario_IdUsuario(u.getIdUsuario())
                .ifPresent(r -> respuesta.put("idRepartidor", r.getIdRepartidor()));
        adminRepo.findByUsuario_IdUsuario(u.getIdUsuario())
                .ifPresent(a -> respuesta.put("idAdmin", a.getIdAdmin()));

        return ResponseEntity.ok(respuesta);
    }
}