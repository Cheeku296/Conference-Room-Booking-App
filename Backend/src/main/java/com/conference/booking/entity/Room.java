package com.conference.booking.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "rooms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name; // e.g., "Conference Room A"

    @Column(nullable = false)
    private int capacity; // e.g., 10 people

    private String location; // e.g., "2nd Floor, East Wing"

    private String amenities; // e.g., "Projector, Whiteboard, Video Conferencing"

    private boolean available = true; // is the room available for booking?
}
