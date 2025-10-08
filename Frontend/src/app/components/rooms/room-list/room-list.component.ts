import { Component, OnInit } from '@angular/core';
import { RoomService } from '../../../services/room.service';
import { Room } from '../../../models/room.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-room-list',
  templateUrl: './room-list.component.html',
  imports: [CommonModule, FormsModule]
})
export class RoomListComponent implements OnInit {
  rooms: Room[] = [];
  loading = true;
  error = '';
  showAddForm = false;
  
  newRoom: Omit<Room, 'id'> = {
    name: '',
    capacity: 10,
    location: '',
    amenities: '',
    available: true
  };

  constructor(
    private roomService: RoomService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadRooms();
  }

  loadRooms() {
    this.loading = true;
    this.roomService.getRooms().subscribe({
      next: (rooms) => {
        this.rooms = rooms;
        this.loading = false;
        console.log('Rooms loaded:', rooms);
      },
      error: (error) => {
        this.loading = false;
        this.error = 'Failed to load rooms. Please try again.';
        console.error('Error loading rooms:', error);
      }
    });
  }

  addRoom() {
    this.roomService.createRoom(this.newRoom as Room).subscribe({
      next: (room) => {
        console.log('Room created successfully:', room);
        this.loadRooms(); 
        this.resetForm();
      },
      error: (error) => {
        console.error('Error creating room:', error);
        this.error = 'Failed to create room. Please check your permissions.';
      }
    });
  }

  resetForm() {
    this.newRoom = {
      name: '',
      capacity: 10,
      location: '',
      amenities: '',
      available: true
    };
    this.showAddForm = false;
  }

  getAmenitiesArray(amenitiesString: string): string[] {
    if (!amenitiesString) return [];
    return amenitiesString.split(',').map(a => a.trim()).filter(a => a);
  }
}