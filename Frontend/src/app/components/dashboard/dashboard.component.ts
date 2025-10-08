import { Component, HostListener, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  imports: [RouterOutlet, CommonModule, RouterModule],
})
export class DashboardComponent implements OnInit {
  currentRoute: string = '';
  mobileMenuOpen = false;
  isLargeScreen = false;

  constructor(public authService: AuthService, private router: Router) {
    
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        this.closeMobileMenu(); 
      });
  }

  ngOnInit() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.isLargeScreen = window.innerWidth >= 1024; 
    if (this.isLargeScreen) {
      this.mobileMenuOpen = false; 
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    if (!this.isLargeScreen) {
      this.mobileMenuOpen = false;
    }
  }

  logout() {
    this.authService.logout();
  }
}