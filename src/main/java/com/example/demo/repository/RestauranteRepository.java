    package com.example.demo.repository;

    import java.util.List;

    import org.springframework.data.jpa.repository.JpaRepository;

    import com.example.demo.entity.Restaurante;

    public interface RestauranteRepository extends JpaRepository<Restaurante, Integer> {
        List<Restaurante> findByEstado(Boolean estado);
        List<Restaurante> findByEstadoTrue();
    }