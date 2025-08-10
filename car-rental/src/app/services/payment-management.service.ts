import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PaymentRecord {
  id: number;
  booking_id: number;
  order_id: string;
  transaction_id?: string;
  payment_method: 'UPI' | 'Card' | 'Cash' | 'Netbanking' | 'Wallet';
  amount: number;
  currency: string;
  payment_status: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled';
  gateway_response?: string;
  payment_date: string;
  refund_amount?: number;
  refund_reason?: string;
  refund_date?: string;
  refund_status?: 'pending' | 'processed' | 'failed';
  created_at: string;
  updated_at: string;
  booking?: {
    id: number;
    user_id: number;
    car_id: number;
    start_date: string;
    end_date: string;
    pickup_location: string;
    drop_location: string;
    status: string;
    payment_status: string;
    paid_amount: number;
    total_amount: number;
    payment_method: string;
    booking_type: string;
    user?: {
      id: number;
      username: string;
      email: string;
      full_name: string;
    };
    car?: {
      id: number;
      carName: string;
      brand: string;
      model: string;
      year: number;
      price: number;
    };
  };
}

export interface CreatePaymentRequest {
  booking_id: number;
  order_id: string;
  transaction_id?: string;
  payment_method: 'UPI' | 'Card' | 'Cash' | 'Netbanking' | 'Wallet';
  amount: number;
  currency?: string;
  payment_status?: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled';
  gateway_response?: string;
}

export interface UpdatePaymentStatusRequest {
  payment_status: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled';
  transaction_id?: string;
  gateway_response?: string;
}

export interface RefundRequest {
  refund_amount?: number;
  refund_reason: string;
}

export interface PaymentStats {
  stats: Array<{
    payment_status: string;
    count: number;
    total_amount: number;
  }>;
  summary: {
    totalPayments: number;
    totalAmount: number;
    totalRefunds: number;
    netAmount: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PaymentManagementService {
  private apiUrl = `${environment.apiUrl}/payment-management`;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('accessToken');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Get all payment records (Admin)
  getAllPayments(): Observable<{ success: boolean; data: PaymentRecord[]; total: number }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[]; total: number }>(
      `${this.apiUrl}`,
      { headers: this.getHeaders() }
    );
  }

  // Get payment by ID
  getPaymentById(id: number): Observable<{ success: boolean; data: PaymentRecord }> {
    return this.http.get<{ success: boolean; data: PaymentRecord }>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // Create payment record
  createPaymentRecord(payment: CreatePaymentRequest): Observable<{ success: boolean; data: PaymentRecord; message: string }> {
    return this.http.post<{ success: boolean; data: PaymentRecord; message: string }>(
      `${this.apiUrl}`,
      payment,
      { headers: this.getHeaders() }
    );
  }

  // Update payment status
  updatePaymentStatus(id: number, updateData: UpdatePaymentStatusRequest): Observable<{ success: boolean; data: PaymentRecord; message: string }> {
    return this.http.put<{ success: boolean; data: PaymentRecord; message: string }>(
      `${this.apiUrl}/${id}/status`,
      updateData,
      { headers: this.getHeaders() }
    );
  }

  // Process refund
  processRefund(id: number, refundData: RefundRequest): Observable<{ success: boolean; data: PaymentRecord; message: string }> {
    return this.http.post<{ success: boolean; data: PaymentRecord; message: string }>(
      `${this.apiUrl}/${id}/refund`,
      refundData,
      { headers: this.getHeaders() }
    );
  }

  // Get payment statistics
  getPaymentStats(): Observable<{ success: boolean; data: PaymentStats }> {
    return this.http.get<{ success: boolean; data: PaymentStats }>(
      `${this.apiUrl}/stats`,
      { headers: this.getHeaders() }
    );
  }

  // Get payments by booking ID
  getPaymentsByBooking(bookingId: number): Observable<{ success: boolean; data: PaymentRecord[] }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[] }>(
      `${this.apiUrl}/booking/${bookingId}`,
      { headers: this.getHeaders() }
    );
  }

  // Delete payment record (Admin)
  deletePayment(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // Get payment records with pagination
  getPaymentsWithPagination(page: number = 1, limit: number = 10): Observable<{ success: boolean; data: PaymentRecord[]; total: number; page: number; limit: number }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[]; total: number; page: number; limit: number }>(
      `${this.apiUrl}?page=${page}&limit=${limit}`,
      { headers: this.getHeaders() }
    );
  }

  // Search payments by order ID or transaction ID
  searchPayments(query: string): Observable<{ success: boolean; data: PaymentRecord[] }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[] }>(
      `${this.apiUrl}/search?q=${encodeURIComponent(query)}`,
      { headers: this.getHeaders() }
    );
  }

  // Get payments by status
  getPaymentsByStatus(status: 'pending' | 'success' | 'failed' | 'refunded' | 'cancelled'): Observable<{ success: boolean; data: PaymentRecord[] }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[] }>(
      `${this.apiUrl}/status/${status}`,
      { headers: this.getHeaders() }
    );
  }

  // Get payments by date range
  getPaymentsByDateRange(startDate: string, endDate: string): Observable<{ success: boolean; data: PaymentRecord[] }> {
    return this.http.get<{ success: boolean; data: PaymentRecord[] }>(
      `${this.apiUrl}/date-range?start=${startDate}&end=${endDate}`,
      { headers: this.getHeaders() }
    );
  }
} 