
package com.starlight.booking.controller;

import com.starlight.booking.client.RoomClient;
import com.starlight.booking.entity.Booking;
import com.starlight.booking.repository.BookingRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository repo;
    private final RoomClient roomClient;

    public BookingController(
            BookingRepository repo,
            RoomClient roomClient) {
        this.repo = repo;
        this.roomClient = roomClient;
    }

    // CREATE BOOKING
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CUSTOMER')")
    public ResponseEntity<?> create(
            @RequestBody Booking b,
            @AuthenticationPrincipal Jwt jwt) {

        Long loggedInUserId = Long.valueOf(jwt.getSubject());

        // Customers can book only for themselves
        if (hasCustomerRole(jwt)) {
            b.setUserId(loggedInUserId);
        }

        if (b.getUserId() == null ||
            b.getRoomId() == null ||
            b.getCheckIn() == null ||
            b.getCheckOut() == null) {

            return ResponseEntity.badRequest().body(
                Map.of("message",
                    "User ID, Room ID, Check-in and Check-out are required")
            );
        }

        if (!b.getCheckOut().isAfter(b.getCheckIn())) {
            return ResponseEntity.badRequest().body(
                Map.of("message",
                    "Check-out date must be after check-in date")
            );
        }

        RoomClient.RoomResponse room;

        try {
            room = roomClient.getRoom(b.getRoomId());
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message",
                    "Room not found or Room Service unavailable")
            );
        }

        if (room == null || !room.active) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Room is not available")
            );
        }

        // Preserve double-booking prevention
        boolean conflict = repo.hasOverlappingBooking(
            b.getRoomId(),
            "CONFIRMED",
            b.getCheckOut(),
            b.getCheckIn()
        );

        if (conflict) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                Map.of("message",
                    "Room is already booked for these dates")
            );
        }

        long nights = ChronoUnit.DAYS.between(
            b.getCheckIn(),
            b.getCheckOut()
        );

        BigDecimal totalAmount = room.pricePerNight.multiply(
            BigDecimal.valueOf(nights)
        );

        b.setTotalAmount(totalAmount);
        b.setStatus("CONFIRMED");
        b.setId(null);

        Booking savedBooking = repo.save(b);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedBooking);
    }

    // ADMIN: VIEW ALL BOOKINGS
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Booking> all() {
        return repo.findAll();
    }

    // ADMIN: VIEW ANY BOOKING
    // CUSTOMER: VIEW OWN BOOKING ONLY
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CUSTOMER')")
    public ResponseEntity<?> get(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        return repo.findById(id).map(b -> {

            if (hasCustomerRole(jwt) &&
                !b.getUserId().equals(getUserId(jwt))) {

                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message",
                            "You cannot access another customer's booking"));
            }

            return ResponseEntity.ok(b);

        }).orElse(ResponseEntity.notFound().build());
    }

    // ADMIN: VIEW BOOKINGS FOR ANY USER
    // CUSTOMER: VIEW OWN BOOKINGS ONLY
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CUSTOMER')")
    public ResponseEntity<?> byUser(
            @PathVariable Long userId,
            @AuthenticationPrincipal Jwt jwt) {

        if (hasCustomerRole(jwt) &&
            !userId.equals(getUserId(jwt))) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message",
                        "You can view only your own bookings"));
        }

        return ResponseEntity.ok(repo.findByUserId(userId));
    }

    // ADMIN: CANCEL ANY BOOKING
    // CUSTOMER: CANCEL OWN BOOKING ONLY
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'CUSTOMER')")
    public ResponseEntity<?> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        return repo.findById(id).map(b -> {

            if (hasCustomerRole(jwt) &&
                !b.getUserId().equals(getUserId(jwt))) {

                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message",
                            "You cannot cancel another customer's booking"));
            }

            b.setStatus("CANCELLED");

            return ResponseEntity.ok(repo.save(b));

        }).orElse(ResponseEntity.notFound().build());
    }

    // GET USER ID FROM JWT SUBJECT
    private Long getUserId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // CHECK CUSTOMER ROLE
    private boolean hasCustomerRole(Jwt jwt) {
        return "CUSTOMER".equals(jwt.getClaimAsString("role"));
    }
}
