package com.starlight.room.entity;
import jakarta.persistence.*;
@Entity @Table(name="properties")
public class Property {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String name;
 private String city; private String address; private String description;
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getName(){return name;} public void setName(String v){name=v;}
 public String getCity(){return city;} public void setCity(String v){city=v;}
 public String getAddress(){return address;} public void setAddress(String v){address=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
}
