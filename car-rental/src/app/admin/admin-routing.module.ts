import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../components/auth/auth.guard';
import { DashboardComponent } from './dashboard/components/dashboard/dashboard.component';
import { CarManagementComponent } from './car-management/car-management.component';
import { AdminLayoutComponent } from './shared/admin-layout/admin-layout.component';
import { CustomerManagementComponent } from './customer-management/customer-management.component';
import { FeedbackManagementComponent } from './feedback-management/feedback-management.component';
import { ReportManagementComponent } from './report-management/report-management.component';
import { ContentManagementComponent } from './content-management/content-management.component';
import { HelpCenterComponent } from './help-center/help-center.component';
import { ManageBookingComponent } from './manage-booking/manage-booking.component';
import { PaymentManagementComponent } from './payment-management/payment-management.component';
import {QueriesListComponent} from './queries-list/queries-list.component'

const routes: Routes = [
  {
    path: '', 
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    data: { role: 'admin' },
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'car-management', component: CarManagementComponent },
      { path: 'customer-management', component: CustomerManagementComponent },
      { path: 'feedback-management', component: FeedbackManagementComponent },
      { path: 'report-management', component: ReportManagementComponent },
      { path: 'content-management', component: ContentManagementComponent },
      { path: 'help-center', component: HelpCenterComponent },
      { path: 'manage-booking', component: ManageBookingComponent },
      { path: 'payment-management', component: PaymentManagementComponent },
      {path:'queries-list',component:QueriesListComponent},

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }