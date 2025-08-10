import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-edit',
  templateUrl: './confirm-edit.component.html',
  styleUrls: ['./confirm-edit.component.css']
})
export class ConfirmEditComponent {
  @Input() itemName: string = '';       // e.g., "User 1" or "Car 1"
  @Input() itemType: string = 'item';  // e.g., "user" or "car"
  @Input() actionType: string = 'save'; // e.g., "save" or "update"
  @Input() warningMessage: string = ''; // Optional custom warning message
  
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  get confirmationMessage(): string {
    if (this.warningMessage) {
      return this.warningMessage;
    }
    return `Are you sure you want to ${this.actionType} changes to this ${this.itemType}${this.itemName ? ` (${this.itemName})` : ''}?`;
  }

  get title(): string {
    const action = this.actionType.charAt(0).toUpperCase() + this.actionType.slice(1);
    return `${action} ${this.itemType.charAt(0).toUpperCase() + this.itemType.slice(1)}`;
  }

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}