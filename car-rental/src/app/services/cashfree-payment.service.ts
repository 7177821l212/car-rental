import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface PaymentRequest {
  orderId: string;
  orderAmount: number;
  orderCurrency: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderNote: string;
  source: string;
  returnUrl: string;
}

export interface PaymentResponse {
  status: string;
  message: string;
  paymentUrl?: string;
  orderId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CashfreePaymentService {
  private http = inject(HttpClient);
  
  // Cashfree Sandbox Configuration
  private readonly SANDBOX_URL = 'https://sandbox.cashfree.com/pg';
  private readonly API_KEY = 'TEST1073777639aae3df3e1a6b1083eb67773701'; // AppID from screenshot
  private readonly SECRET_KEY = 'cfsk_ma_test_5c7bd0b5ade41179a652682a70977af7_59c9176e'; // Secret Key from screenshot

  constructor() {}

  /**
   * Create a payment order
   */
  async createPaymentOrder(paymentData: PaymentRequest): Promise<PaymentResponse> {
    try {
      const orderData = {
        order_id: paymentData.orderId,
        order_amount: paymentData.orderAmount,
        order_currency: paymentData.orderCurrency,
        customer_details: {
          customer_id: `CUST_${Date.now()}`,
          customer_name: paymentData.customerName,
          customer_email: paymentData.customerEmail,
          customer_phone: paymentData.customerPhone
        },
        order_meta: {
          return_url: `http://localhost:3000/api/payment/callback`,
          notify_url: `http://localhost:3000/api/payment/webhook`
        },
        // Add additional return URL for better compatibility
        return_url: `http://localhost:3000/api/payment/callback`
      };

      const response: any = await this.http.post(`${environment.apiUrl}/payment/create-order`, orderData).toPromise();
      
      // Check if the backend response indicates success
      if (response.status === 'success' && response.payment_url) {
        return {
          status: 'success',
          message: response.message || 'Payment order created successfully',
          paymentUrl: response.payment_url,
          orderId: response.order_id
        };
      } else {
        return {
          status: 'error',
          message: response.message || 'Payment order creation failed'
        };
      }
    } catch (error: any) {
      console.error('Payment order creation failed:', error);
      return {
        status: 'error',
        message: error.error?.message || 'Payment order creation failed'
      };
    }
  }

  /**
   * Verify payment status
   */
  async verifyPayment(orderId: string): Promise<any> {
    try {
      const response: any = await this.http.get(`${environment.apiUrl}/payment/verify/${orderId}`).toPromise();
      return response;
    } catch (error: any) {
      console.error('Payment verification failed:', error);
      throw error;
    }
  }

  /**
   * Get payment methods available
   */
  getAvailablePaymentMethods() {
    return [
      { id: 'upi', name: 'UPI', icon: 'fas fa-mobile-alt', description: 'Pay using UPI' },
      { id: 'card', name: 'Credit/Debit Card', icon: 'far fa-credit-card', description: 'Pay using card' },
      { id: 'netbanking', name: 'Net Banking', icon: 'fas fa-university', description: 'Pay using net banking' },
      { id: 'wallet', name: 'Wallet', icon: 'fas fa-wallet', description: 'Pay using wallet' }
    ];
  }
} 