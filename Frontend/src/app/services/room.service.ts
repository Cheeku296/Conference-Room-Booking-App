import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Room } from '../models/room.model';
import { Observable, catchError, tap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private apiUrl = 'http://localhost:8080/api/rooms';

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

  getRooms(): Observable<Room[]> {
    console.log('Fetching rooms from:', this.apiUrl);
    
    // Always use authentication for rooms since it seems to be required
    return this.http.get<Room[]>(this.apiUrl, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(rooms => console.log('Rooms loaded successfully:', rooms)),
      catchError(error => {
        console.error('Rooms API error:', error);
        throw error;
      })
    );
  }

  createRoom(room: Room): Observable<Room> {
    return this.http.post<Room>(this.apiUrl, room, { 
      headers: this.getAuthHeaders() 
    });
  }

  updateRoom(id: number, room: Room): Observable<Room> {
    return this.http.put<Room>(`${this.apiUrl}/${id}`, room, { 
      headers: this.getAuthHeaders() 
    });
  }

  deleteRoom(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { 
      headers: this.getAuthHeaders() 
    });
  }
}