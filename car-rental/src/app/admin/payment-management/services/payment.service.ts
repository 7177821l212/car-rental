import { Injectable } from '@angular/core';
import { PaymentRecord } from '../models/payment.model';
import { of, delay } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private mockData: PaymentRecord[] = [
    {
      bookingId: 'CR-2023-001',
      customerName: 'Ramanaa',
      carModel: 'Toyota Camry 2023',
      status: 'Paid',
      paidAmount: 120.50,
      refundRequested: false,
      paymentDate: new Date('2023-05-15')
    },
    {
      bookingId: 'CR-2023-002',
      customerName: 'Gogul',
      carModel: 'Honda Accord 2022',
      status: 'Pending',
      paidAmount: 95.75,
      refundRequested: false,
      paymentDate: new Date('2023-05-16')
    },
    {
      bookingId: 'CR-2023-003',
      customerName: 'sathish',
      carModel: 'Ford Mustang 2023',
      status: 'Refunded',
      paidAmount: 210.00,
      refundRequested: true,
      paymentDate: new Date('2023-05-10'),
      refundReason: 'Trip was cancelled due to emergency.'
    },
    {
      bookingId: 'CR-2023-004',
      customerName: 'kavin',
      carModel: 'Tesla Model 3',
      status: 'Paid',
      paidAmount: 180.25,
      refundRequested: true,
      paymentDate: new Date('2023-05-18'),
      refundReason: 'Car was not available at pickup time.'
    },
  ];

  getPayments() {
    return of([...this.mockData]).pipe(delay(500));
  }

  processRefund(bookingId: string) {
    const record = this.mockData.find(r => r.bookingId === bookingId);
    if (record) {
      record.status = 'Refunded';
      return of({ success: true }).pipe(delay(300));
    }
    return of({ success: false, message: 'Record not found' }).pipe(delay(300));
  }
}