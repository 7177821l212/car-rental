// src/app/admin/shared/components/toast/toast.component.ts
import { Component } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    @if (show) {
      <div class="fixed top-4 right-4 z-50 animate-fade-in">
        <div class="bg-green-500 text-white px-4 py-2 rounded shadow-lg flex items-center">
          {{ message }}
          <button (click)="onClose()" class="ml-2">
            ✕
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class ToastComponent {
  show = false;
  message = '';

  constructor(private toastService: ToastService) {
    this.toastService.toastState$.subscribe(state => {
      this.show = state.show;
      this.message = state.message;
    });
  }

  onClose() {
    this.toastService.hide();
  }
}