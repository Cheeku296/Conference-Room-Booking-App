import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../../services/booking.service'; 
import { RoomService } from '../../../services/room.service'; 
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-booking-form',
  templateUrl: './booking-form.component.html',
  imports: [FormsModule, CommonModule, RouterModule],
})
export class BookingFormComponent implements OnInit {
  rooms: any[] = [];
  existingBookings: any[] = []; 
  loading = false;
  roomsLoading = true;
  bookingsLoading = false;
  error = '';
  
  booking = { 
    roomId: '', 
    startTime: '', 
    endTime: '' 
  };

  constructor(
    private roomService: RoomService, 
    private bookingService: BookingService, 
    public router: Router 
  ) {}

  ngOnInit() {
    this.loadRooms();
  }

  loadRooms() {
    this.roomsLoading = true;
    this.roomService.getRooms().subscribe({
      next: (data) => {
        this.rooms = data.filter(room => room.available);
        this.roomsLoading = false;
        console.log('Available rooms loaded:', this.rooms);
        
        
        this.loadExistingBookings();
      },
      error: (error) => {
        console.error('Error loading rooms:', error);
        this.error = 'Failed to load available rooms. Please try again.';
        this.roomsLoading = false;
      }
    });
  }

  loadExistingBookings() {
    this.bookingsLoading = true;
    this.bookingService.getBookings().subscribe({
      next: (bookings) => {
        this.existingBookings = bookings;
        this.bookingsLoading = false;
        console.log('Existing bookings loaded for conflict checking:', this.existingBookings);
      },
      error: (error) => {
        console.error('Error loading existing bookings:', error);
        this.bookingsLoading = false;
        
      }
    });
  }

  hasTimeConflict(): { hasConflict: boolean; conflictingBooking?: any } {
    if (!this.booking.roomId || !this.booking.startTime || !this.booking.endTime) {
      return { hasConflict: false };
    }

    const newStart = new Date(this.booking.startTime);
    const newEnd = new Date(this.booking.endTime);

    if (newStart >= newEnd) {
      this.error = 'End time must be after start time';
      return { hasConflict: true };
    }

    const roomBookings = this.existingBookings.filter(
      booking => booking.room?.id?.toString() === this.booking.roomId
    );

    for (const existingBooking of roomBookings) {
      const existingStart = new Date(existingBooking.startTime);
      const existingEnd = new Date(existingBooking.endTime);

      if (
        (newStart >= existingStart && newStart < existingEnd) || 
        (newEnd > existingStart && newEnd <= existingEnd) ||    
        (newStart <= existingStart && newEnd >= existingEnd)   
      ) {
        return { 
          hasConflict: true, 
          conflictingBooking: existingBooking 
        };
      }
    }

    return { hasConflict: false };
  }

  validateForm(): boolean {
    if (!this.booking.roomId || !this.booking.startTime || !this.booking.endTime) {
      this.error = 'Please fill in all fields';
      return false;
    }

    const conflictCheck = this.hasTimeConflict();
    if (conflictCheck.hasConflict) {
      if (conflictCheck.conflictingBooking) {
        const conflictStart = new Date(conflictCheck.conflictingBooking.startTime).toLocaleString();
        const conflictEnd = new Date(conflictCheck.conflictingBooking.endTime).toLocaleString();
        this.error = `Time slot conflicts with existing booking from ${conflictStart} to ${conflictEnd}`;
      } else {
        this.error = 'Invalid time selection. End time must be after start time.';
      }
      return false;
    }

    const startTime = new Date(this.booking.startTime);
    const endTime = new Date(this.booking.endTime);
    const now = new Date();

    if (startTime < now) {
      this.error = 'Cannot book rooms in the past';
      return false;
    }

    const minDuration = 30 * 60 * 1000; 
    if ((endTime.getTime() - startTime.getTime()) < minDuration) {
      this.error = 'Minimum booking duration is 30 minutes';
      return false;
    }

    const maxDuration = 4 * 60 * 60 * 1000; 
    if ((endTime.getTime() - startTime.getTime()) > maxDuration) {
      this.error = 'Maximum booking duration is 4 hours';
      return false;
    }

    return true;
  }

  submit() {
    this.error = '';

    if (!this.validateForm()) {
      return;
    }

    this.loading = true;

    this.bookingService.createBooking(this.booking).subscribe({
      next: (response) => {
        console.log('Booking created successfully:', response);
        this.loading = false;
        this.router.navigate(['/dashboard/bookings']);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error creating booking:', error);
        this.loading = false;
        
        let errorMessage = 'Failed to create booking. Please try again.';
        
        if (error.error && typeof error.error === 'string') {
          errorMessage = error.error;
        } else if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 500) {
          const errorText = error.error || '';
          if (errorText.includes('Room is already booked for this time slot')) {
            errorMessage = 'This room is already booked for the selected time slot. Please choose a different time or room.';
          }
        } else if (error.status === 409) {
          errorMessage = 'This time slot is no longer available. Please choose a different time.';
        }
        
        this.error = errorMessage;
      }
    });
  }

  onTimeChange() {
    if (this.error && (this.error.includes('conflicts') || this.error.includes('time selection'))) {
      this.error = '';
    }
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}