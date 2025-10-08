// login.component.ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  imports: [CommonModule, FormsModule]
})
export class LoginComponent {
  credentials = {
    usernameOrEmail: '',
    password: ''
  };
  loading = false;
  error = '';

  constructor(public authService: AuthService, private router: Router) {}

  login() {
    this.loading = true;
    this.error = '';

    console.log('Attempting login with', this.credentials.usernameOrEmail);

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        
        if (response && response.accessToken) {
          this.authService.saveToken(response.accessToken);
          this.router.navigate(['/dashboard']);
        } else {
          this.error = 'Invalid response from server';
          console.error('No accessToken in response:', response);
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.error = 'Login failed. Please check your credentials.';
        this.loading = false;
      }
    });
  }

  debugToken() {
    this.authService.debugToken();
  }
}