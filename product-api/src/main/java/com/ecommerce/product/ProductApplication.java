package com.ecommerce.product;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import java.util.List;
import java.util.Map;

@SpringBootApplication
@RestController
@RequestMapping("/api")
public class ProductApplication {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public static void main(String[] args) {
        SpringApplication.run(ProductApplication.class, args);
    }

    @GetMapping("/")
    public Map<String, String> home() {
        return Map.of("message", "Product API is running", "version", "1.0");
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return Map.of("status", "healthy", "database", "connected");
        } catch (Exception e) {
            return Map.of("status", "unhealthy", "database", "disconnected");
        }
    }

    @GetMapping("/products")
    public List<Map<String, Object>> getProducts() {
        return jdbcTemplate.queryForList("SELECT * FROM products");
    }

    @PostMapping("/products")
    public Map<String, String> createProduct(@RequestBody Map<String, Object> product) {
        jdbcTemplate.update(
            "INSERT INTO products (name, price, description) VALUES (?, ?, ?)",
            product.get("name"), product.get("price"), product.get("description")
        );
        return Map.of("message", "Product created successfully");
    }
}
