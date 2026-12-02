
package com.starlight.booking.repository;

import com.starlight.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserId(Long userId);

    @Query("""
        SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END
        FROM Booking b
        WHERE b.roomId = :roomId
        AND b.status = :status
        AND b.checkIn < :newCheckOut
        AND b.checkOut > :newCheckIn
    """)
    boolean hasOverlappingBooking(
        @Param("roomId") Long roomId,
        @Param("status") String status,
        @Param("newCheckOut") LocalDate newCheckOut,
        @Param("newCheckIn") LocalDate newCheckIn
    );
}
