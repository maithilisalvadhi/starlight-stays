
package com.starlight.room.controller;

import com.starlight.room.entity.Room;
import com.starlight.room.repository.RoomRepository;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.*;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomRepository repo;

    public RoomController(RoomRepository repo) {
        this.repo = repo;
    }

    // ADMIN ONLY - ADD ROOM
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Room> create(@RequestBody Room r) {
        r.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repo.save(r));
    }

    // ADMIN AND CUSTOMER - VIEW ALL ROOMS
    @GetMapping
    public List<Room> all() {
        return repo.findAll();
    }

    // ADMIN AND CUSTOMER - VIEW ROOM BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Room> get(@PathVariable Long id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ADMIN AND CUSTOMER - VIEW ROOMS BY PROPERTY
    @GetMapping("/property/{propertyId}")
    public List<Room> byProperty(@PathVariable Long propertyId) {
        return repo.findByPropertyId(propertyId);
    }

    // ADMIN ONLY - UPDATE ROOM
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Room> update(
            @PathVariable Long id,
            @RequestBody Room r) {

        return repo.findById(id).map(x -> {
            x.setPropertyId(r.getPropertyId());
            x.setRoomType(r.getRoomType());
            x.setCapacity(r.getCapacity());
            x.setPricePerNight(r.getPricePerNight());
            x.setActive(r.isActive());

            return ResponseEntity.ok(repo.save(x));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ADMIN ONLY - DELETE ROOM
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
