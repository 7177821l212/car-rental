import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CashfreePaymentService, PaymentRequest } from '../../../services/cashfree-payment.service';

@Component({
  selector: 'app-payement-page',
  imports: [CommonModule,FormsModule],
  templateUrl: './payement-page.component.html',
  styleUrl: './payement-page.component.css'
})
export class PayementPageComponent {
  car: any = null;
  bookingId: string = 'BK-' + Math.floor(100000 + Math.random() * 900000);
  totalPrice: number = 0;
  searchLocation: string = '';
  searchDropCity: string = '';
  searchStartDate: string = '';
  searchEndDate: string = '';
  showConfirmationModal: boolean = false;
  currentStep = 3;
  isProcessingPayment: boolean = false;

  private paymentService = inject(CashfreePaymentService);

  constructor(private route: ActivatedRoute, private router: Router) {
    this.initializeComponent();
  }

  private initializeComponent(): void {
    const carId = this.route.snapshot.paramMap.get('id');
    const allCarsStr = localStorage.getItem('allCars');
    let selectedCar = null;
    if (allCarsStr && carId) {
      try {
        const allCars = JSON.parse(allCarsStr);
        selectedCar = allCars.find((c: any) => String(c.id) === String(carId));
      } catch {}
    }
    if (selectedCar) {
      this.car = selectedCar;
    }
    const carSearchStr = localStorage.getItem('carSearch');
    if (carSearchStr) {
      try {
        const carSearch = JSON.parse(carSearchStr);
        this.searchLocation = carSearch.location || 'Coimbatore';
        this.searchDropCity = carSearch.dropCity || '';
        this.searchStartDate = carSearch.startDate || '';
        this.searchEndDate = carSearch.endDate || '';
      } catch {}
    }
    this.calculateTotalPrice();
  }

  calculateTotalPrice(): void {
    if (!this.car) return;
    let numDays = 1;
    if (this.searchStartDate && this.searchEndDate) {
      const start = new Date(this.searchStartDate);
      const end = new Date(this.searchEndDate);
      numDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000*60*60*24)) + 1);
    }
    const basePrice = this.car.price * numDays;
    const platformFee = 100;
    const gstAmount = Math.round(basePrice * 0.18);
    this.totalPrice = basePrice + platformFee + gstAmount;
  }



    async confirmBooking(): Promise<void> {
    this.isProcessingPayment = true;

    try {
      // Get current user details
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      
      if (!currentUser.token) {
        alert('Please log in to proceed with payment');
        this.isProcessingPayment = false;
        return;
      }

      // Create payment request
      const paymentRequest: PaymentRequest = {
        orderId: this.bookingId,
        orderAmount: this.totalPrice,
        orderCurrency: 'INR',
        customerName: currentUser.fullName || 'Test Customer',
        customerEmail: currentUser.email || 'test@example.com',
        customerPhone: currentUser.mobile || '9999999999',
        orderNote: `Car rental booking for ${this.car?.carName}`,
        source: 'web',
        returnUrl: `http://localhost:4200/payment-success`
      };

      console.log('🔐 Creating payment order:', paymentRequest);

      // Create payment order
      const paymentResponse = await this.paymentService.createPaymentOrder(paymentRequest);

      if (paymentResponse.status === 'success' && paymentResponse.paymentUrl) {
        console.log('✅ Payment order created, redirecting to:', paymentResponse.paymentUrl);
        
        // Store booking details in localStorage
        this.storeBookingDetails();
        
        // Show "Redirecting to Payment Gateway" message briefly before redirecting
        this.isProcessingPayment = true;
        setTimeout(() => {
          console.log('🔄 Redirecting to payment gateway:', paymentResponse.paymentUrl);
          if (paymentResponse.paymentUrl) {
            window.location.href = paymentResponse.paymentUrl;
          }
        }, 1000); // 1 second delay to show the message
      } else {
        this.isProcessingPayment = false;
        throw new Error(paymentResponse.message || 'Payment order creation failed');
      }

    } catch (error: any) {
      console.error('❌ Payment error:', error);
      alert(`Payment failed: ${error.message || 'Unknown error'}`);
      this.isProcessingPayment = false;
    } finally {
      this.isProcessingPayment = false;
    }
  }

  private storeBookingDetails(): void {
    // Store booking details temporarily for payment success page
    // This will be replaced by actual database storage after payment
    const booking = {
      id: this.bookingId,
      carImage: this.car?.image,
      carName: this.car?.name,
      startDate: this.searchStartDate,
      endDate: this.searchEndDate,
      pickupLocation: this.searchLocation,
      dropLocation: this.searchDropCity || this.searchLocation,
      status: 'Upcoming',
      totalPrice: this.totalPrice
    };
    
    // Store temporarily for payment success page
    localStorage.setItem('tempBooking', JSON.stringify(booking));
    console.log('📋 Temporary booking stored for payment success page');
    
    // Note: Actual booking will be saved to database after successful payment
    // via the backend payment callback
  }

  goToMyBookings(): void {
    this.showConfirmationModal = false;
            this.router.navigate(['/user/my-bookings']);
  }

  goToHome(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/']);
  }
}
