import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Booking } from '../models/booking.model';
import { Observable, catchError, tap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private apiUrl = 'http://localhost:8080/api/bookings';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    
    if (token) {
      return new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      });
    }
    return new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  getBookings(): Observable<Booking[]> {
    console.log('Getting bookings - User is admin:', this.authService.isAdmin());
    
    // Use correct endpoints:
    // - Admin: /api/bookings (all bookings)
    // - User: /api/bookings/my (user's own bookings)
    const endpoint = this.authService.isAdmin() 
      ? this.apiUrl 
      : `${this.apiUrl}/my`;
    
    console.log('Calling bookings endpoint:', endpoint);
    
    return this.http.get<Booking[]>(endpoint, { 
      headers: this.getAuthHeaders() 
    }).pipe(
      tap(response => console.log('Bookings API response:', response)),
      catchError(error => {
        console.error('Bookings API error:', error);
        throw error;
      })
    );
  }

  createBooking(data: any): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, data, { 
      headers: this.getAuthHeaders() 
    });
  }

  // services/booking.service.ts
updateStatus(id: number, status: string): Observable<any> {
  console.log('Updating booking', id, 'to status:', status);
  
  // Send status as URL parameter, not in request body
  return this.http.put(
    `${this.apiUrl}/${id}/status?status=${status}`, 
    {}, // Empty body for @RequestParam
    { headers: this.getAuthHeaders() }
  ).pipe(
    tap(response => console.log('Status update response:', response)),
    catchError(error => {
      console.error('Status update error:', error);
      throw error;
    })
  );
}
}