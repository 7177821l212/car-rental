// query-details-modal.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Query } from '../models/query.model';
import { QueryService, QueryResponse } from '../services/query.service';

@Component({
  selector: 'app-query-details-modal',
  templateUrl: './query-details-modal.component.html',
  styleUrls: ['./query-details-modal.component.css'],
  imports: [CommonModule, FormsModule],
  standalone: true
})
export class QueryDetailsModalComponent {
  @Input() query: Query = {} as Query;
  @Output() close = new EventEmitter<void>();

  responseText: string = '';
  adminName: string = 'Admin Team';
  isSendingEmail: boolean = false;
  emailStatus: { success: boolean; message: string } | null = null;

  constructor(private queryService: QueryService) {}

  onClose(): void {
    this.close.emit();
  }

  sendResponse(): void {
    if (!this.responseText.trim()) {
      this.emailStatus = { success: false, message: 'Please enter a response message.' };
      return;
    }

    this.isSendingEmail = true;
    this.emailStatus = null;

    const responseData: QueryResponse = {
      response: this.responseText.trim(),
      adminName: this.adminName.trim() || 'Admin Team'
    };

    this.queryService.sendResponse(this.query.id, responseData).subscribe({
      next: (result) => {
        this.isSendingEmail = false;
        if (result.emailSent) {
          this.emailStatus = { 
            success: true, 
            message: `Response sent successfully! Email delivered to ${this.query.email}` 
          };
          
          // Update query status
          this.query.status = 'replied';
          this.query.adminResponse = this.responseText;
          this.query.respondedAt = new Date();
          this.query.respondedBy = this.adminName;
          
          // Close modal after 2 seconds
          setTimeout(() => {
            this.onClose();
          }, 2000);
        } else {
          this.emailStatus = { 
            success: false, 
            message: 'Response saved but email delivery failed. Please try again.' 
          };
        }
      },
      error: (error) => {
        this.isSendingEmail = false;
        console.error('Error sending response:', error);
        this.emailStatus = { 
          success: false, 
          message: 'Failed to send response. Please try again.' 
        };
      }
    });
  }
}