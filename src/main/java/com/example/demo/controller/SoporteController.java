package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Calificacion;
import com.example.demo.entity.Cliente;
import com.example.demo.entity.Pedido;
import com.example.demo.entity.Pqrs;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.CalificacionRepository;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.PedidoRepository;
import com.example.demo.repository.PqrsRepository;
import com.example.demo.repository.UsuarioRepository;

@RestController
@RequestMapping("/api/soporte")
@CrossOrigin(origins = "*")
public class SoporteController {

    private final PqrsRepository pqrsRepo;
    private final UsuarioRepository usuarioRepo;
    private final CalificacionRepository calificacionRepo;
    private final PedidoRepository pedidoRepo;
    private final ClienteRepository clienteRepo;

    public SoporteController(PqrsRepository pqrsRepo, UsuarioRepository usuarioRepo,
                             CalificacionRepository calificacionRepo, PedidoRepository pedidoRepo,
                             ClienteRepository clienteRepo) {
        this.pqrsRepo = pqrsRepo;
        this.usuarioRepo = usuarioRepo;
        this.calificacionRepo = calificacionRepo;
        this.pedidoRepo = pedidoRepo;
        this.clienteRepo = clienteRepo;
    }

    @GetMapping("/pqrs")
    public List<Pqrs> listarPqrs() {
        return pqrsRepo.findAll();
    }

    @PostMapping("/pqrs")
    public ResponseEntity<Pqrs> crearPqrs(@RequestBody Map<String, Object> body) {
        Integer idUsuario = Integer.parseInt(body.get("idUsuario").toString());
        Usuario usuario = usuarioRepo.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Pqrs pqrs = new Pqrs();
        pqrs.setUsuario(usuario);
        pqrs.setTipoReclamo(body.get("tipoReclamo").toString());
        pqrs.setDescripcion(body.get("descripcion").toString());
        pqrs.setEstado("Pendiente");

        return ResponseEntity.ok(pqrsRepo.save(pqrs));
    }

    @PostMapping("/calificaciones")
    public ResponseEntity<Calificacion> calificarPedido(@RequestBody Map<String, Object> body) {
        Integer idPedido = Integer.parseInt(body.get("idPedido").toString());
        Integer idCliente = Integer.parseInt(body.get("idCliente").toString());

        Pedido pedido = pedidoRepo.findById(idPedido)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
        Cliente cliente = clienteRepo.findById(idCliente)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        Calificacion cal = new Calificacion();
        cal.setPedido(pedido);
        cal.setCliente(cliente);
        cal.setPuntuacion(Integer.parseInt(body.get("puntuacion").toString()));
        cal.setComentario((String) body.getOrDefault("comentario", ""));

        return ResponseEntity.ok(calificacionRepo.save(cal));
    }
}