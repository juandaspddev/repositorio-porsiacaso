package com.example.demo.controller;

import java.time.Year;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import com.example.demo.entity.Usuario;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.UsuarioRepository;

import jakarta.servlet.http.HttpSession;

@Controller
public class PageController {

    private final UsuarioRepository usuarioRepo;
    private final ClienteRepository clienteRepo;

    public PageController(UsuarioRepository usuarioRepo, ClienteRepository clienteRepo) {
        this.usuarioRepo = usuarioRepo;
        this.clienteRepo = clienteRepo;
    }

    private void addCommonAttributes(Model model, String pageTitle) {
        model.addAttribute("pageTitle", pageTitle);
        model.addAttribute("currentYear", Year.now().getValue());
    }

    @GetMapping({"/", "/index", "/index.html"})
    public String index(Model model) {
        addCommonAttributes(model, "FASHOTF Delivery | Comida rápida a domicilio");
        return "index";
    }

    @GetMapping({"/menu", "/menu.html", "/pages/menu.html"})
    public String menu(Model model) {
        addCommonAttributes(model, "Menú - Fashotf Delivery");
        return "menu";
    }

    @GetMapping({"/carrito", "/carrito.html", "/pages/carrito.html"})
    public String carrito(Model model) {
        addCommonAttributes(model, "Carrito - Fashotf Delivery");
        return "carrito";
    }

    @GetMapping({"/login", "/login.html", "/pages/login.html"})
    public String login(Model model) {
        addCommonAttributes(model, "Iniciar Sesión - Fashotf Delivery");
        return "login";
    }

    @GetMapping({"/cliente", "/cliente.html", "/pages/cliente.html"})
    public String cliente(HttpSession session, Model model) {
        addCommonAttributes(model, "Mi Cuenta - Fashotf Delivery");

        Usuario usuarioSesion = (Usuario) session.getAttribute("usuarioActual");
        if (usuarioSesion == null) {
            return "redirect:/login";
        }

        Usuario usuarioActual = usuarioRepo.findById(usuarioSesion.getIdUsuario())
                .orElse(usuarioSesion);

        model.addAttribute("usuario", usuarioActual);
        clienteRepo.findByUsuario_IdUsuario(usuarioActual.getIdUsuario())
                .ifPresent(cliente -> model.addAttribute("cliente", cliente));

        return "cliente";
    }

    @GetMapping({"/ofertas", "/ofertas.html", "/pages/ofertas.html"})
    public String ofertas(Model model) {
        addCommonAttributes(model, "Ofertas Flash - Fashotf Delivery");
        return "ofertas";
    }

    @GetMapping({"/rastreo", "/rastreo.html", "/pages/rastreo.html"})
    public String rastreo(Model model) {
        addCommonAttributes(model, "Rastreo en Vivo - Fashotf Delivery");
        return "rastreo";
    }

    @GetMapping({"/historial", "/historial.html", "/pages/historial.html"})
    public String historial(Model model) {
        addCommonAttributes(model, "Historial - Fashotf Delivery");
        return "historial";
    }

    @GetMapping({"/fash-club", "/fash-club.html", "/pages/fash-club.html"})
    public String fashClub(Model model) {
        addCommonAttributes(model, "FashClub - Fashotf Delivery");
        return "fash-club";
    }
}