// src/app/admin/shared/services/toast.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastSubject = new BehaviorSubject<{message: string, show: boolean}>({message: '', show: false});
  toastState$ = this.toastSubject.asObservable();

  show(message: string, duration: number = 5000) {
    this.toastSubject.next({message, show: true});
    setTimeout(() => this.hide(), duration);
  }

  hide() {
    this.toastSubject.next({message: '', show: false});
  }
}