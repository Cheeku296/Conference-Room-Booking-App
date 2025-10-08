import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private tokenKey = 'jwt_token';
  
  private cachedRole: string = '';
  private roleDecoded = false;

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: { usernameOrEmail: string; password: string }) {
    return this.http.post<{ accessToken: string; tokenType: string }>(
      `${this.apiUrl}/signin`, 
      credentials
    );
  }

  saveToken(token: string) {
    if (!token) {
      console.error('Token is undefined or null');
      return;
    }
    
    if (token.length < 10) {
      console.error('Token seems too short:', token);
      return;
    }

    console.log('Saving token...');
    localStorage.setItem(this.tokenKey, token);
    
    this.cachedRole = '';
    this.roleDecoded = false;
    
    console.log('Token saved successfully!');
  }

  getToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    
    if (!token) {
      return null;
    }

    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.error('Invalid JWT format');
      this.clearInvalidToken();
      return null;
    }

    return token;
  }

  private clearInvalidToken() {
    localStorage.removeItem(this.tokenKey);
    this.cachedRole = '';
    this.roleDecoded = false;
  }

  logout() {
    this.clearInvalidToken();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUserRole(): string {
    if (this.roleDecoded) {
      return this.cachedRole;
    }

    const token = this.getToken();
    if (!token) {
      this.cachedRole = '';
      this.roleDecoded = true;
      return '';
    }

    try {
      const tokenParts = token.split('.');
      const payload = tokenParts[1];
      
      let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      
      const decodedPayload = JSON.parse(atob(base64));
      
      if (decodedPayload.roles && Array.isArray(decodedPayload.roles) && decodedPayload.roles.length > 0) {
        this.cachedRole = decodedPayload.roles[0];
      } else {
        this.cachedRole = '';
      }
      
      this.roleDecoded = true;
      return this.cachedRole;
    } catch (error) {
      console.error('Error decoding token:', error);
      this.cachedRole = '';
      this.roleDecoded = true;
      return '';
    }
  }

  isAdmin(): boolean {
    const role = this.getUserRole();
    return role === 'ROLE_ADMIN';
  }

  debugToken() {
    const token = this.getToken();
    console.log('=== TOKEN DEBUG ===');
    console.log('Token exists:', !!token);
    console.log('Token length:', token?.length);
    console.log('Cached role:', this.cachedRole);
    
    if (token) {
      const tokenParts = token.split('.');
      console.log('Token parts count:', tokenParts.length);
      
      try {
        const payload = JSON.parse(atob(tokenParts[1]));
        console.log('Token payload:', payload);
      } catch (e) {
        console.error('Error parsing token payload:', e);
      }
    }
  }
}