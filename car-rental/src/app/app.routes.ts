// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './components/auth/auth.guard';
import { AdminAuthGuard } from './components/auth/admin-auth.guard';
import { AdminLayoutComponent } from './admin/shared/admin-layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'booking/:id',
    loadComponent: () => import('./components/Booking/booking-confirmation/booking-confirmation.component').then(m => m.BookingConfirmationComponent)
  },
  {
    path: 'booking/:id/payment',
    loadComponent: () => import('./components/Booking/payement-page/payement-page.component').then(m => m.PayementPageComponent)
  },
  {
    path: 'payment-success',
    loadComponent: () => import('./components/payment-success/payment-success.component').then(m => m.PaymentSuccessComponent)
  },
  // Public routes
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'car-listing',
    loadComponent: () => import('./components/Booking/car-listing/car-listing.component').then(m => m.CarListingComponent)
  },
  { 
    path: 'user', 
    loadChildren: () => import('./components/user/user-routing.module').then(m => m.UserRoutingModule),
    canActivate: [AuthGuard]
  },


  {
    path: 'admin',
    component: AdminLayoutComponent, 
    canActivate: [AdminAuthGuard], 
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./admin/dashboard/components/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Admin Dashboard'
      },
      {
        path: 'car-management',
        loadComponent: () => import('./admin/car-management/car-management.component').then(m => m.CarManagementComponent),
        title: 'Car Management',
      },
      {
        path: 'customer-management',
        loadComponent: () => import('./admin/customer-management/customer-management.component').then(m => m.CustomerManagementComponent),
        title: 'Customer Management'
      },

      {
        path: 'feedback-management',
        loadComponent: () => import('./admin/feedback-management/feedback-management.component').then(m => m.FeedbackManagementComponent),
        title: 'Feedback Management',
      },
      {
        path: 'report-management',
        loadComponent: () => import('./admin/report-management/report-management.component').then(m => m.ReportManagementComponent),
        title: 'Report Management',
      },
            {
        path: 'content-management',
        loadComponent: () => import('./admin/content-management/content-management.component').then(m => m.ContentManagementComponent),
        title: 'Content Management',
      },
      {
        path: 'help-center',
        loadComponent: () => import('./admin/help-center/help-center.component').then(m => m.HelpCenterComponent),
        title: 'Help Center',
      },
      {
        path: 'manage-booking',
        loadComponent: () => import('./admin/manage-booking/manage-booking.component').then(m => m.ManageBookingComponent),
        title: 'Manage Booking',
      },
      {
        path: 'payment-management',
        loadComponent: () => import('./admin/payment-management/payment-management.component').then(m => m.PaymentManagementComponent),
        title: 'Payment Management',
      },
      {
        path: 'queries-list',
        loadComponent: () => import('./admin/queries-list/queries-list.component').then(m => m.QueriesListComponent),
        title: 'Queries List',
      }

    ]
  },

  // Protected user routes (for future use)
  // ...

  // Wildcard route - must be last
  {
    path: '**',
    redirectTo: '/404'
  }
];