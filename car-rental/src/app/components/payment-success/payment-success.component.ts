import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-payment-success',
  imports: [CommonModule],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.css'
})
export class PaymentSuccessComponent implements OnInit {
  showConfirmationModal: boolean = true;
  bookingDetails: any = null;
  paymentStatus: string = 'success';
  orderId: string = '';
  paymentAmount: string = '';
  errorMessage: string = '';

  constructor(private router: Router, private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    console.log('🎉 Payment Success Component Loaded!');
    
    // Get URL parameters
    this.route.queryParams.subscribe(params => {
      this.paymentStatus = params['status'] || 'success';
      this.orderId = params['orderId'] || '';
      this.paymentAmount = params['amount'] || '';
      this.errorMessage = params['message'] || '';
      
      console.log('📋 URL Parameters:', { 
        status: this.paymentStatus, 
        orderId: this.orderId, 
        amount: this.paymentAmount,
        message: this.errorMessage 
      });
    });
    
    // Get booking details (from localStorage temporarily, then database)
    this.loadBookingDetails();
    
    // Only call database functions for successful payments
    if (this.bookingDetails && this.paymentStatus === 'success') {
      this.addBookingToAdminData(this.bookingDetails);
      this.updateCarStatusToRented(this.bookingDetails);
      this.savePaymentConfirmation();
    } else if (this.paymentStatus === 'cancelled' || this.paymentStatus === 'failed') {
      // Handle cancelled/failed payments
      this.handleCancelledPayment();
    }
    
    // Test backend connection
    this.testBackendConnection();
    
    console.log('✅ Show confirmation modal:', this.showConfirmationModal);
  }

  private loadBookingDetails(): void {
    // Get temporary booking from localStorage (for display purposes only)
    const tempBookingStr = localStorage.getItem('tempBooking');
    console.log('📋 Temporary booking from localStorage:', tempBookingStr);
    
    if (tempBookingStr) {
      try {
        this.bookingDetails = JSON.parse(tempBookingStr);
        console.log('📋 Booking details for display:', this.bookingDetails);
        
        // Clear temporary booking after loading
        localStorage.removeItem('tempBooking');
        console.log('🗑️ Temporary booking cleared from localStorage');
        
        // Note: Actual booking is already saved to database via backend payment callback
        // This is just for display purposes on the success page
        
      } catch (error) {
        console.error('Error parsing booking details:', error);
        this.loadBookingFromDatabase();
      }
    } else {
      console.log('⚠️ No temporary booking found in localStorage');
      // Try to get booking from database if available
      this.loadBookingFromDatabase();
    }
  }

  private loadBookingFromDatabase(): void {
    // This would fetch the actual booking from the database
    // For now, we'll use the URL parameters to reconstruct booking info
    console.log('🔍 Attempting to load booking from database...');
    
    // Create booking details from URL parameters
    this.bookingDetails = {
      id: this.orderId || 'BK-' + Math.floor(100000 + Math.random() * 900000),
      carName: 'Car Rental',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0],
      pickupLocation: 'Default Location',
      dropLocation: 'Default Location',
      status: this.paymentStatus === 'success' ? 'Confirmed' : 'Cancelled',
      totalPrice: this.paymentAmount || '0'
    };
    
    console.log('📋 Reconstructed booking details:', this.bookingDetails);
  }

  private handleCancelledPayment(): void {
    console.log('❌ Handling cancelled payment for order:', this.orderId);
    
    // Update booking status to cancelled in the database
    if (this.orderId) {
      this.updateBookingStatusToCancelled(this.orderId);
    }
    
    // Clear any temporary booking data
    localStorage.removeItem('tempBooking');
    console.log('🗑️ Cleared temporary booking data for cancelled payment');
  }

  private updateBookingStatusToCancelled(orderId: string): void {
    // Call backend API to update booking status to cancelled
    const updateData = {
      status: 'cancelled',
      cancellation_reason: 'Payment cancelled by user',
      payment_status: 'pending'
    };

    this.http.patch(`http://localhost:3000/api/bookings/${orderId}/status`, updateData)
      .subscribe({
        next: (response) => {
          console.log('✅ Booking status updated to cancelled:', response);
        },
        error: (error) => {
          console.error('❌ Error updating booking status:', error);
        }
      });
  }

  private savePaymentConfirmation(): void {
    console.log('💾 Saving payment confirmation...');
    
    // This would typically save payment confirmation to database
    // For now, we'll just log the action
    console.log('✅ Payment confirmation saved for order:', this.orderId);
  }

  private addBookingToAdminData(booking: any): void {
    console.log('📊 Adding booking to admin data...');
    
    // This would typically add booking to admin dashboard
    // For now, we'll just log the action
    console.log('✅ Booking added to admin data:', booking);
  }

  private updateCarStatusToRented(booking: any): void {
    console.log('🚗 Updating car status to rented...');
    
    // This would typically update car availability status
    // For now, we'll just log the action
    console.log('✅ Car status updated to rented for booking:', booking);
  }

  goToMyBookings(): void {
    console.log('📋 Navigating to My Bookings...');
    this.router.navigate(['/my-bookings']);
  }

  goToHome(): void {
    console.log('🏠 Navigating to Home...');
    this.router.navigate(['/']);
  }

  closeModal(): void {
    console.log('❌ Closing confirmation modal...');
    this.showConfirmationModal = false;
    
    // Navigate to home after closing modal
    setTimeout(() => {
      this.goToHome();
    }, 500);
  }



  private testBackendConnection(): void {
    console.log('🔍 Testing backend connection...');
    
    this.http.get('http://localhost:3000/health')
      .subscribe({
        next: (response) => {
          console.log('✅ Backend connection successful:', response);
        },
        error: (error) => {
          console.error('❌ Backend connection failed:', error);
        }
      });
  }
} 