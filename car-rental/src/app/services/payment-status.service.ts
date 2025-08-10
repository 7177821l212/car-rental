import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentStatus {
  status: 'success' | 'failed' | 'cancelled' | 'pending';
  orderId?: string;
  amount?: string;
  message?: string;
}

export interface BookingUpdate {
  status: 'confirmed' | 'cancelled' | 'completed';
  payment_status: 'paid' | 'pending' | 'refunded';
  cancellation_reason?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentStatusService {

  private readonly API_BASE_URL = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  /**
   * Update booking status based on payment result
   */
  updateBookingStatus(orderId: string, paymentStatus: PaymentStatus): Observable<any> {
    const updateData: BookingUpdate = {
      status: paymentStatus.status === 'success' ? 'confirmed' : 'cancelled',
      payment_status: paymentStatus.status === 'success' ? 'paid' : 'pending',
      cancellation_reason: paymentStatus.status === 'cancelled' ? 'Payment cancelled by user' : undefined
    };

    console.log('🔄 Updating booking status:', { orderId, updateData });

    return this.http.patch(`${this.API_BASE_URL}/bookings/${orderId}/status`, updateData);
  }

  /**
   * Handle cancelled payment
   */
  handleCancelledPayment(orderId: string): Observable<any> {
    console.log('❌ Handling cancelled payment for order:', orderId);
    
    const updateData: BookingUpdate = {
      status: 'cancelled',
      payment_status: 'pending',
      cancellation_reason: 'Payment cancelled by user'
    };

    return this.http.patch(`${this.API_BASE_URL}/bookings/${orderId}/status`, updateData);
  }

  /**
   * Handle failed payment
   */
  handleFailedPayment(orderId: string, errorMessage?: string): Observable<any> {
    console.log('❌ Handling failed payment for order:', orderId);
    
    const updateData: BookingUpdate = {
      status: 'cancelled',
      payment_status: 'pending',
      cancellation_reason: `Payment failed: ${errorMessage || 'Unknown error'}`
    };

    return this.http.patch(`${this.API_BASE_URL}/bookings/${orderId}/status`, updateData);
  }

  /**
   * Handle successful payment
   */
  handleSuccessfulPayment(orderId: string, amount: string): Observable<any> {
    console.log('✅ Handling successful payment for order:', orderId);
    
    const updateData: BookingUpdate = {
      status: 'confirmed',
      payment_status: 'paid'
    };

    return this.http.patch(`${this.API_BASE_URL}/bookings/${orderId}/status`, updateData);
  }

  /**
   * Get booking details by order ID
   */
  getBookingByOrderId(orderId: string): Observable<any> {
    return this.http.get(`${this.API_BASE_URL}/bookings/${orderId}`);
  }

  /**
   * Clear temporary booking data
   */
  clearTemporaryBookingData(): void {
    localStorage.removeItem('tempBooking');
    console.log('🗑️ Cleared temporary booking data');
  }
} 