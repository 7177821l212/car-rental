// src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { PendingChangesGuard } from './components/auth/pending-changes.guard';
import { RegisterComponent } from './components/auth/register/register.component';
import { AuthGuard } from './components/auth/auth.guard';
import { HomeComponent } from './components/home/home.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent, canDeactivate: [PendingChangesGuard] },
  { path: 'register', component: RegisterComponent },
  { path: 'car-listing', loadComponent: () => import('./components/Booking/car-listing/car-listing.component').then(m => m.CarListingComponent) },
  { path: 'user-dashboard', loadComponent: () => import('./components/user/shared/user-layout/user-layout.component').then(m => m.UserLayoutComponent), canActivate: [AuthGuard] },
  { path: 'booking/:id/payment', loadComponent: () => import('./components/Booking/payement-page/payement-page.component').then(m => m.PayementPageComponent) },
  { path: 'payment-success', loadComponent: () => import('./components/payment-success/payment-success.component').then(m => m.PaymentSuccessComponent) },
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) 
  },
  { path: '**', redirectTo: '/home' },
];

import { AuthService } from './components/auth/auth.service';

@NgModule({
  imports: [RouterModule.forRoot(routes,
    {
    anchorScrolling: 'enabled',
    scrollPositionRestoration: 'enabled'
    }
  )],
  exports: [RouterModule]
})
export class AppRoutingModule { 
  constructor(public authService: AuthService) {}

  ngOnInit() {
    // Block browser navigation if logged in
    if (this.authService.isAuthenticated()) {
      window.onbeforeunload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = '';
        return '';
      };
    } else {
      window.onbeforeunload = null;
    }
  }

  ngOnDestroy() {
    window.onbeforeunload = null;
  }
}