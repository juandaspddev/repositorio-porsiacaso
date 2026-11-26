package com.example.demo.controller;

import com.example.demo.entity.Producto;
import com.example.demo.entity.Restaurante;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.RestauranteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo")
@CrossOrigin(origins = "*")
public class CatalogoController {

    private final RestauranteRepository restauranteRepo;
    private final ProductoRepository productoRepo;

    public CatalogoController(RestauranteRepository restauranteRepo, ProductoRepository productoRepo) {
        this.restauranteRepo = restauranteRepo;
        this.productoRepo = productoRepo;
    }

    @GetMapping("/restaurantes")
    public List<Restaurante> listarRestaurantes() {
        return restauranteRepo.findByEstadoTrue();
    }

    @PostMapping("/restaurantes")
    public Restaurante crearRestaurante(@RequestBody Restaurante restaurante) {
        return restauranteRepo.save(restaurante);
    }

    @GetMapping("/productos")
    public List<Producto> listarProductosDisponibles() {
        return productoRepo.findByEstadoTrueAndStockGreaterThan(0);
    }

    @GetMapping("/restaurantes/{idRestaurante}/productos")
    public List<Producto> listarProductosPorRestaurante(@PathVariable Integer idRestaurante) {
        return productoRepo.findByRestaurante_IdRestauranteAndEstadoTrue(idRestaurante);
    }

    @PostMapping("/productos")
    public ResponseEntity<Producto> crearProducto(@RequestBody Producto producto) {
        return ResponseEntity.ok(productoRepo.save(producto));
    }
}