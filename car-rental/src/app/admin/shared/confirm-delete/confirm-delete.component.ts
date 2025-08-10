import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-delete',
  templateUrl: './confirm-delete.component.html',
  styleUrls: ['./confirm-delete.component.css']
})
export class ConfirmDeleteComponent {
  @Input() itemName: string = '';       // e.g., "User 1" or "Car 1"
  @Input() itemType: string = 'item';  // e.g., "user" or "car"
  @Input() warningMessage: string = ''; // Optional custom warning message
  
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  get confirmationMessage(): string {
    if (this.warningMessage) {
      return this.warningMessage;
    }
    return `Are you sure you want to delete this ${this.itemType}${this.itemName ? ` (${this.itemName})` : ''}? This action cannot be undone.`;
  }

  get title(): string {
    return `Delete ${this.itemType.charAt(0).toUpperCase() + this.itemType.slice(1)}`;
  }

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}