
package com.starlight.room.controller;

import com.starlight.room.entity.Property;
import com.starlight.room.repository.PropertyRepository;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.*;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyRepository repo;

    public PropertyController(PropertyRepository repo) {
        this.repo = repo;
    }

    // ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Property> create(@RequestBody Property p) {
        p.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(p));
    }

    // ADMIN AND CUSTOMER
    @GetMapping
    public List<Property> all() {
        return repo.findAll();
    }

    // ADMIN AND CUSTOMER
    @GetMapping("/{id}")
    public ResponseEntity<Property> get(@PathVariable Long id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Property> update(
            @PathVariable Long id,
            @RequestBody Property p) {

        return repo.findById(id).map(x -> {
            x.setName(p.getName());
            x.setCity(p.getCity());
            x.setAddress(p.getAddress());
            x.setDescription(p.getDescription());
            return ResponseEntity.ok(repo.save(x));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {

        if (!repo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
