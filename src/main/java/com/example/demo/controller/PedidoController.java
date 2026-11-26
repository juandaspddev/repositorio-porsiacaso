package com.example.demo.controller;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Cliente;
import com.example.demo.entity.DetalleProducto;
import com.example.demo.entity.Entrega;
import com.example.demo.entity.Pago;
import com.example.demo.entity.Pedido;
import com.example.demo.entity.Producto;
import com.example.demo.entity.Repartidor;
import com.example.demo.entity.Restaurante;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.DetalleProductoRepository;
import com.example.demo.repository.EntregaRepository;
import com.example.demo.repository.PagoRepository;
import com.example.demo.repository.PedidoRepository;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.RepartidorRepository;
import com.example.demo.repository.RestauranteRepository;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    private final PedidoRepository pedidoRepo;
    private final DetalleProductoRepository detalleRepo;
    private final ClienteRepository clienteRepo;
    private final RestauranteRepository restauranteRepo;
    private final ProductoRepository productoRepo;
    private final PagoRepository pagoRepo;
    private final EntregaRepository entregaRepo;
    private final RepartidorRepository repartidorRepo;

    public PedidoController(PedidoRepository pedidoRepo, DetalleProductoRepository detalleRepo,
                            ClienteRepository clienteRepo, RestauranteRepository restauranteRepo,
                            ProductoRepository productoRepo, PagoRepository pagoRepo,
                            EntregaRepository entregaRepo, RepartidorRepository repartidorRepo) {
        this.pedidoRepo = pedidoRepo;
        this.detalleRepo = detalleRepo;
        this.clienteRepo = clienteRepo;
        this.restauranteRepo = restauranteRepo;
        this.productoRepo = productoRepo;
        this.pagoRepo = pagoRepo;
        this.entregaRepo = entregaRepo;
        this.repartidorRepo = repartidorRepo;
    }

    @GetMapping
    public List<Pedido> listarTodos() {
        return pedidoRepo.findAll();
    }

    @GetMapping("/cliente/{idCliente}")
    public List<Pedido> listarPorCliente(@PathVariable Integer idCliente) {
        return pedidoRepo.findByCliente_IdClienteOrderByFechaPedidoDesc(idCliente);
    }

    @GetMapping("/{idPedido}/detalles")
    public List<DetalleProducto> verDetalles(@PathVariable Integer idPedido) {
        return detalleRepo.findByPedido_IdPedido(idPedido);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> crearPedido(@RequestBody Map<String, Object> body) {
        Integer idCliente = Integer.parseInt(body.get("idCliente").toString());
        Integer idRestaurante = Integer.parseInt(body.get("idRestaurante").toString());
        String metodoPago = body.getOrDefault("metodoPago", "Efectivo").toString();

        List items = (List) body.get("items");

        if (items == null || items.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "El pedido debe incluir al menos un ítem"));
        }

        Cliente cliente = clienteRepo.findById(idCliente)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        Restaurante restaurante = restauranteRepo.findById(idRestaurante)
                .orElseThrow(() -> new RuntimeException("Restaurante no encontrado"));

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setRestaurante(restaurante);
        pedido.setEstado("Pendiente");
        pedido = pedidoRepo.save(pedido);

        BigDecimal subtotalGeneral = BigDecimal.ZERO;

        for (Object obj : items) {
            Map<?, ?> item = (Map<?, ?>) obj;
            Integer idProducto = Integer.parseInt(item.get("idProducto").toString());
            Integer cantidad = Integer.parseInt(item.get("cantidad").toString());

            Producto prod = productoRepo.findById(idProducto)
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + idProducto));

            if (prod.getStock() < cantidad) {
                throw new RuntimeException("Stock insuficiente para: " + prod.getNombre());
            }

            prod.setStock(prod.getStock() - cantidad);
            productoRepo.save(prod);

            BigDecimal subItem = prod.getPrecio().multiply(BigDecimal.valueOf(cantidad));
            subtotalGeneral = subtotalGeneral.add(subItem);

            DetalleProducto detalle = new DetalleProducto();
            detalle.setPedido(pedido);
            detalle.setProducto(prod);
            detalle.setCantidad(cantidad);
            detalle.setPrecioUnitario(prod.getPrecio());
            detalle.setSubtotal(subItem);
            detalleRepo.save(detalle);
        }

        BigDecimal impuestos = subtotalGeneral.multiply(new BigDecimal("0.19")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotalGeneral.add(impuestos);

        pedido.setSubtotal(subtotalGeneral);
        pedido.setImpuestos(impuestos);
        pedido.setTotal(total);
        pedidoRepo.save(pedido);

        Pago pago = new Pago();
        pago.setPedido(pedido);
        pago.setMonto(total);
        pago.setMetodoPago(metodoPago);
        pago.setEstadoPago("Pendiente");
        pagoRepo.save(pago);

        Entrega entrega = new Entrega();
        entrega.setPedido(pedido);
        entrega.setEstadoEntrega("Pendiente");
        entregaRepo.save(entrega);

        cliente.setPuntosAcumulados(cliente.getPuntosAcumulados() + total.intValue() / 1000);
        clienteRepo.save(cliente);

        return ResponseEntity.ok(Map.of(
                "mensaje", "Pedido creado con éxito",
                "pedido", pedido
        ));
    }

    @PatchMapping("/{idPedido}/estado")
    public ResponseEntity<?> cambiarEstado(@PathVariable Integer idPedido, @RequestBody Map<String, String> body) {
        Pedido pedido = pedidoRepo.findById(idPedido)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
        pedido.setEstado(body.get("estado"));
        pedidoRepo.save(pedido);
        return ResponseEntity.ok(pedido);
    }

    @PatchMapping("/{idPedido}/asignar-repartidor/{idRepartidor}")
    public ResponseEntity<?> asignarRepartidor(@PathVariable Integer idPedido, @PathVariable Integer idRepartidor) {
        Entrega entrega = entregaRepo.findByPedido_IdPedido(idPedido)
                .orElseThrow(() -> new RuntimeException("Entrega no encontrada"));
        Repartidor repartidor = repartidorRepo.findById(idRepartidor)
                .orElseThrow(() -> new RuntimeException("Repartidor no encontrado"));

        entrega.setRepartidor(repartidor);
        entrega.setFechaSalida(LocalDateTime.now());
        entrega.setEstadoEntrega("En camino");
        entregaRepo.save(entrega);

        Pedido pedido = entrega.getPedido();
        pedido.setEstado("En camino");
        pedidoRepo.save(pedido);

        return ResponseEntity.ok(entrega);
    }
}