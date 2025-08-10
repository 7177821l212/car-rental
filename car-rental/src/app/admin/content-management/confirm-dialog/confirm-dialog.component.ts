import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
        <h3 class="text-lg font-bold mb-4 text-red-500">{{ title || 'Confirmation' }}</h3>
        <p class="mb-6 text-black">{{ message }}</p>
        <div class="flex justify-end space-x-3">
          <button (click)="onCancel()" class="px-4 py-2 border border-gray-300 rounded-lg text-black hover:bg-gray-100">
            {{ cancelText || 'Cancel' }}
          </button>
          <button (click)="onConfirm()" class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
            {{ confirmText || 'Confirm' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  @Input() title: string = '';
  @Input() message: string = '';
  @Input() cancelText: string = 'Cancel';
  @Input() confirmText: string = 'Confirm';
  @Output() confirmed = new EventEmitter<boolean>();

  onConfirm() {
    this.confirmed.emit(true);
  }

  onCancel() {
    this.confirmed.emit(false);
  }
}