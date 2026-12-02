STARLIGHT STAYS & RESORTS - BACKEND STARTER
===========================================

IMPORTANT:
1. Install JDK 21 and configure it in Spring Tool Suite.
2. Install MySQL Server + MySQL Workbench.
3. Extract this ZIP to a simple path, e.g. C:\Projects\Starlight-Hospitality.
4. Open STS -> File -> Import -> Maven -> Existing Maven Projects.
5. Browse to the extracted Starlight-Hospitality folder (the one containing the root pom.xml).
6. Select all five projects and click Finish.
7. Wait for Maven dependencies to download.
8. Open application.properties in user-service, room-service and booking-service.
9. Replace CHANGE_ME with your own MySQL root password in all three files.
10. Save all files.

DATABASES:
The JDBC URL uses createDatabaseIfNotExist=true, so MySQL will create:
- starlight_user_db
- starlight_room_db
- starlight_booking_db
when each service first connects. The MySQL user must have permission to create databases.
Hibernate ddl-auto=update creates/updates tables for this learning project.

RUN ORDER:
1. DiscoveryServerApplication.java -> Run As -> Spring Boot App
2. UserServiceApplication.java -> Run As -> Spring Boot App
3. RoomServiceApplication.java -> Run As -> Spring Boot App
4. BookingServiceApplication.java -> Run As -> Spring Boot App
5. ApiGatewayApplication.java -> Run As -> Spring Boot App

CHECK:
Open http://localhost:8761
You should see USER-SERVICE, ROOM-SERVICE, BOOKING-SERVICE and API-GATEWAY registered.

GATEWAY BASE URL:
http://localhost:8080

INITIAL TEST ENDPOINTS:
POST   http://localhost:8080/api/users/register
POST   http://localhost:8080/api/users/login
GET    http://localhost:8080/api/users
POST   http://localhost:8080/api/properties
GET    http://localhost:8080/api/properties
POST   http://localhost:8080/api/rooms
GET    http://localhost:8080/api/rooms
POST   http://localhost:8080/api/bookings
GET    http://localhost:8080/api/bookings

SAMPLE JSON - REGISTER:
{
  "fullName": "Test Customer",
  "email": "customer@example.com",
  "password": "Pass@123",
  "role": "CUSTOMER"
}

SAMPLE JSON - PROPERTY:
{
  "name": "Starlight Beach Resort",
  "city": "Visakhapatnam",
  "address": "Beach Road",
  "description": "Sea-facing resort"
}

SAMPLE JSON - ROOM:
{
  "propertyId": 1,
  "roomType": "Deluxe",
  "capacity": 2,
  "pricePerNight": 3500.00,
  "active": true
}

SAMPLE JSON - BOOKING:
{
  "userId": 1,
  "roomId": 1,
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-13"
}

NOTES:
- This is the initial backend foundation for local development and Postman testing.
- Login currently verifies the BCrypt password and returns basic user details; JWT authentication and role-based endpoint protection are NOT configured yet.
- Booking conflict validation is included. For production-grade concurrent booking safety, we will add transaction/locking or database constraints and robust error handling in a later hardening stage.
- Do not deploy this starter publicly as-is. It is intended for local learning and staged development.
- If Maven reports a Java version error, verify Window -> Preferences -> Java -> Installed JREs and set JDK 21.
