package com.starlight.booking.client;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.math.BigDecimal;
@FeignClient(name="ROOM-SERVICE")
public interface RoomClient {
 @GetMapping("/api/rooms/{id}") RoomResponse getRoom(@PathVariable("id") Long id);
 class RoomResponse {
  public Long id; public Long propertyId; public String roomType; public int capacity; public BigDecimal pricePerNight; public boolean active;
 }
}
