// user-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserLayoutComponent } from './shared/user-layout/user-layout.component';
import { DashboardComponent } from '../user/dashboard/dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: UserLayoutComponent,
    children: [

      { path: 'dashboard', component: DashboardComponent },
      { path: 'profile', loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent) },
      { path: 'saved-locations', loadComponent: () => import('./saved-location/saved-location.component').then(m => m.SavedLocationComponent) },
      { path: 'my-bookings', loadComponent: () => import('./my-bookings/my-bookings.component').then(m => m.MyBookingsComponent) },
      { path: 'settings', loadComponent: () => import('./settings/settings.component').then(m => m.SettingsComponent) },
      { path: 'reviews', loadComponent: () => import('./reviews/reviews.component').then(m => m.ReviewsComponent) },
      { path: 'help-center', loadComponent: () => import('./help-center/help-center.component').then(m => m.HelpCenterComponent) },
      { path: 'my-documents', loadComponent: () => import('./documents/documents.component').then(m => m.DocumentsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({ 
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }