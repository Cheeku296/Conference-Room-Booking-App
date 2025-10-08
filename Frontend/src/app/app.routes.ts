import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BookingListComponent } from './components/booking/booking-list/booking-list.component';
import { BookingFormComponent } from './components/booking/booking-form/booking-form.component';
import { RoomListComponent } from './components/rooms/room-list/room-list.component';
import { RoomManagementComponent } from './components/room-management/room-management.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'bookings', pathMatch: 'full' },
      { path: 'bookings', component: BookingListComponent },
      { path: 'bookings/new', component: BookingFormComponent },
      { path: 'rooms', component: RoomListComponent }, 
      { path: 'rooms/manage', component: RoomManagementComponent, canActivate: [AdminGuard] }, 
    ],
  },
  { path: '**', redirectTo: 'login' },
];