# Conference Room Booking App

This repository contains a **Conference Room Booking Application** with a **frontend** built in **Angular** and a **backend** built in **Spring Boot**. The application allows users to book conference rooms, manage bookings, and handle authentication and authorization.


## Repository Structure

<pre>
Conference-Room-Booking-App/
├── Frontend/          # Angular application (UI)
└── Backend/           # Spring Boot REST API (business logic & database)
</pre>

## Features

- User Authentication & Authorization (Login/Signup, Admin/User roles)
- Room Management (Add, update, delete rooms by Admin)
- Booking System (Users can book, view, or cancel bookings)
- Dashboard displaying bookings and available rooms

## Prerequisites

- **Frontend**: Node.js (v14+), Angular CLI  
- **Backend**: Java JDK 17+, Maven, MySQL (or any relational DB)

## Setup Instructions

### Backend

```bash
cd Backend
# Update database settings in src/main/resources/application.properties ( Replace the database connection string, username, password with your credentials)
mvn clean install
mvn spring-boot:run
Backend runs at http://localhost:8080. 
```
### Frontend
```bash
cd Frontend
npm install
ng serve
Frontend runs at http://localhost:4200.
```



### Usage
- Access the frontend via browser at http://localhost:4200
- Signup/Login as user or admin
- Admin can manage rooms and view all bookings
- Users can create, view, and cancel their bookings

### Tech Stack
- **Frontend**: Angular, TypeScript, Tailwind CSS
- **Backend**: Spring Boot, Java, Maven
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
