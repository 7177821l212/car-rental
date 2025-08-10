import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-cancel',
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Unsaved Changes</h3>
        <p class="text-gray-600 mb-6">You have unsaved changes. Are you sure you want to cancel?</p>
        <div class="flex justify-end space-x-3">
          <button (click)="cancel.emit()" class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            Continue Editing
          </button>
          <button (click)="confirm.emit()" class="px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-black hover:bg-gray-800">
            Discard Changes
          </button>
        </div>
      </div>
    </div>
  `,
  standalone: true
})
export class ConfirmCancelComponent {
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}