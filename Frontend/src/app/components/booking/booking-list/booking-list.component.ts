import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../../services/booking.service'; 
import { AuthService } from '../../../services/auth.service';
import { Booking } from '../../../models/booking.model'; 
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-booking-list',
  templateUrl: './booking-list.component.html',
  imports: [CommonModule, RouterModule],
})
export class BookingListComponent implements OnInit {
  bookings: Booking[] = [];
  loading = true;
  error = '';
  
  isAdminUser = false;
  pageTitle = '';

  constructor(private bookingService: BookingService, private authService: AuthService) {}

  ngOnInit() {
    this.isAdminUser = this.authService.isAdmin();
    this.pageTitle = this.isAdminUser ? 'All Bookings' : 'My Bookings';
    
    console.log('BookingList Component Initialized - User is admin:', this.isAdminUser);
    this.loadBookings();
  }

  loadBookings() {
    this.loading = true;
    this.error = '';
    
    console.log('Starting to load bookings...');
    
    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.bookings = this.sortBookingsByDate(data);
        this.loading = false;
        console.log('Bookings loaded and sorted successfully. Count:', this.bookings.length);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading bookings:', error);
        
        if (error.status === 401) {
          this.error = 'Authentication failed. Please login again.';
        } else if (error.status === 403) {
          this.error = 'You do not have permission to view bookings.';
        } else if (error.status === 404) {
          this.error = 'Bookings endpoint not found. Please check the API URL.';
        } else if (error.status === 0) {
          this.error = 'Cannot connect to server. Please make sure the backend is running.';
        } else {
          this.error = `Failed to load bookings. Error: ${error.message}`;
        }
      }
    });
  }

  private sortBookingsByDate(bookings: Booking[]): Booking[] {
    return bookings.sort((a, b) => {
      const dateA = new Date(a.startTime).getTime();
      const dateB = new Date(b.startTime).getTime();
      return dateB - dateA; 
    });
  }

  approveBooking(id: number) {
    this.bookingService.updateStatus(id, 'APPROVED').subscribe({
      next: () => {
        console.log('Booking approved:', id);
        this.loadBookings();
      },
      error: (error) => {
        console.error('Error approving booking:', error);
        alert('Failed to approve booking. Please try again.');
      }
    });
  }

  rejectBooking(id: number) {
    this.bookingService.updateStatus(id, 'REJECTED').subscribe({
      next: () => {
        console.log('Booking rejected:', id);
        this.loadBookings();
      },
      error: (error) => {
        console.error('Error rejecting booking:', error);
        alert('Failed to reject booking. Please try again.');
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}