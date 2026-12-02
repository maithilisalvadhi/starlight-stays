package com.starlight.room.entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
@Entity @Table(name="rooms")
public class Room {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private Long propertyId;
 @Column(nullable=false) private String roomType;
 private int capacity;
 @Column(nullable=false,precision=10,scale=2) private BigDecimal pricePerNight;
 private boolean active=true;
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public Long getPropertyId(){return propertyId;} public void setPropertyId(Long v){propertyId=v;}
 public String getRoomType(){return roomType;} public void setRoomType(String v){roomType=v;}
 public int getCapacity(){return capacity;} public void setCapacity(int v){capacity=v;}
 public BigDecimal getPricePerNight(){return pricePerNight;} public void setPricePerNight(BigDecimal v){pricePerNight=v;}
 public boolean isActive(){return active;} public void setActive(boolean v){active=v;}
}
