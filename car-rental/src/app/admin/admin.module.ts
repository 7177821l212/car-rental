import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminRoutingModule } from './admin-routing.module';
import { DashboardComponent } from './dashboard/components/dashboard/dashboard.component';
import { CarManagementComponent } from './car-management/car-management.component';
import { AdminLayoutComponent } from './shared/admin-layout/admin-layout.component';
import { ConfirmDialogComponent } from './shared/confirm-dialog/confirm-dialog.component';
import { CustomerManagementComponent } from './customer-management/customer-management.component';
import { FeedbackManagementComponent } from './feedback-management/feedback-management.component';
import { ReportManagementComponent } from './report-management/report-management.component';
import { HelpCenterComponent } from './help-center/help-center.component';

import { ConfirmDeleteComponent } from './shared/confirm-delete/confirm-delete.component';
import { QueriesListComponent } from './queries-list/queries-list.component';



@NgModule({
  declarations: [
    AdminLayoutComponent,
    DashboardComponent,
    CarManagementComponent,
    CustomerManagementComponent,  
    FeedbackManagementComponent,
    ReportManagementComponent, // Declared in ContentManagementModule
    ConfirmDialogComponent,
    HelpCenterComponent,
    ConfirmDeleteComponent,
    QueriesListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    AdminRoutingModule,
  ]
})
export class AdminModule { }