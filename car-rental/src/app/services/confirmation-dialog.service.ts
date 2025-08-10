import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ConfirmDialogComponent } from '../admin/shared/confirm-dialog/confirm-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationDialogService {
  private confirmSubject = new Subject<{ title: string; message: string; result: Subject<boolean> }>();

  // Observable for parent/root component to subscribe and show the dialog
  onConfirmRequest$ = this.confirmSubject.asObservable();

  confirm(title: string, message: string): Observable<boolean> {
    const result = new Subject<boolean>();
    this.confirmSubject.next({ title, message, result });
    return result.asObservable();
  }
}