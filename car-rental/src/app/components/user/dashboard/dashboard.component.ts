// dashboard.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../services/booking.service';
import { PaymentManagementService } from '../../../services/payment-management.service';
import { UserService } from '../../../services/user.service';
import { CarService } from '../../../services/car.service';
import { Booking } from '../../../models/booking.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  imports: [CommonModule, FormsModule]
})
export class DashboardComponent implements OnInit {
  userName = '';
  userFullName = '';
  currentBookings: Booking[] = [];
  recentBookings: Booking[] = [];
  loading = false;
  error = '';

  // Date change modal
  showDateChangeModal = false;
  selectedBooking: Booking | null = null;
  newStartDate = '';
  newEndDate = '';
  dateChangeError = '';

  // Cancellation modal
  showCancelModal = false;
  cancelReason = '';
  cancelError = '';

  constructor(
    private bookingService: BookingService,
    private paymentService: PaymentManagementService,
    private userService: UserService,
    private carService: CarService
  ) {}

  ngOnInit() {
    console.log('🚀 Dashboard component initialized');
    this.loadUserProfile();
    this.loadUserBookings();
  }

  loadUserProfile() {
    this.userService.getProfile().subscribe({
      next: (profile) => {
        console.log('User profile loaded:', profile);
        this.userName = profile.username || '';
        this.userFullName = profile.full_name || '';
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        this.userName = 'User';
        this.userFullName = 'User';
      }
    });
  }

  loadUserBookings() {
    this.loading = true;
    this.error = '';
    
    console.log('🔄 Loading user bookings...');
    
    this.bookingService.getUserBookings().subscribe({
      next: (bookings) => {
        console.log('📋 Received bookings:', bookings);
        this.currentBookings = bookings;
        
        // Get recent bookings (last 5)
        this.recentBookings = this.currentBookings.slice(0, 5);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading bookings:', error);
        this.error = 'Failed to load bookings. Please try again.';
        this.loading = false;
      }
    });
  }

  activeTab(): string {
    return 'dashboard';
  }

  goToCarListing() {
    alert('Go to car listing!');
  }

  navigateTo(section: string) {
    alert('Navigate to: ' + section);
  }

  openDateChangeModal(booking: Booking) {
    this.selectedBooking = booking;
    this.newStartDate = booking.start_date;
    this.newEndDate = booking.end_date;
    this.dateChangeError = '';
    this.showDateChangeModal = true;
  }

  validateDateChange(): boolean {
    if (!this.selectedBooking) return false;

    const today = new Date();
    const startDate = new Date(this.newStartDate);
    const endDate = new Date(this.newEndDate);
    const originalStartDate = new Date(this.selectedBooking.start_date);

    const daysUntilBooking = Math.ceil((originalStartDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilBooking <= 2) {
      this.dateChangeError = 'Cannot change dates within 2 days of booking start date.';
      return false;
    }

    if (startDate >= endDate) {
      this.dateChangeError = 'End date must be after start date.';
      return false;
    }

    if (startDate < today) {
      this.dateChangeError = 'Start date cannot be in the past.';
      return false;
    }

    return true;
  }

  updateBookingDates() {
    if (!this.selectedBooking || !this.validateDateChange()) {
      return;
    }

    const updatedData = {
      start_date: this.newStartDate,
      end_date: this.newEndDate
    };

    if (!this.selectedBooking.id) return;
    this.bookingService.updateBooking(this.selectedBooking.id, updatedData).subscribe({
      next: (updatedBooking) => {
        const index = this.currentBookings.findIndex(b => b.id === this.selectedBooking!.id);
        if (index !== -1) {
          this.currentBookings[index] = updatedBooking;
        }
        
        this.showDateChangeModal = false;
        this.selectedBooking = null;
        alert('Booking dates updated successfully!');
      },
      error: (error) => {
        console.error('Error updating booking:', error);
        this.dateChangeError = 'Failed to update booking. Please try again.';
      }
    });
  }

  closeDateChangeModal() {
    this.showDateChangeModal = false;
    this.selectedBooking = null;
    this.dateChangeError = '';
  }

  openCancelModal(booking: Booking) {
    this.selectedBooking = booking;
    this.cancelReason = '';
    this.cancelError = '';
    this.showCancelModal = true;
  }

  validateCancellation(): boolean {
    if (!this.selectedBooking) return false;

    const today = new Date();
    const startDate = new Date(this.selectedBooking.start_date);
    const daysUntilBooking = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilBooking < 2) {
      this.cancelError = 'Cannot cancel booking within 2 days of start date.';
      return false;
    }

    if (this.selectedBooking.status === 'cancelled') {
      this.cancelError = 'Booking is already cancelled.';
      return false;
    }

    if (this.selectedBooking.status === 'completed') {
      this.cancelError = 'Cannot cancel completed booking.';
      return false;
    }

    return true;
  }

  cancelBooking() {
    if (!this.selectedBooking || !this.validateCancellation()) {
      return;
    }

    const reason = this.cancelReason || 'Cancelled by user';

    if (!this.selectedBooking.id) return;
    this.bookingService.cancelBooking(this.selectedBooking.id, reason).subscribe({
      next: (cancelledBooking) => {
        const index = this.currentBookings.findIndex(b => b.id === this.selectedBooking!.id);
        if (index !== -1) {
          this.currentBookings[index] = cancelledBooking;
        }

        if (cancelledBooking.payment_status === 'paid' && cancelledBooking.paid_amount > 0) {
          this.processRefund(cancelledBooking);
        }

        this.showCancelModal = false;
        this.selectedBooking = null;
        alert('Booking cancelled successfully!');
      },
      error: (error) => {
        console.error('Error cancelling booking:', error);
        this.cancelError = 'Failed to cancel booking. Please try again.';
      }
    });
  }

  processRefund(booking: Booking) {
    const bookingId = booking.id || 0;
    this.paymentService.getPaymentsByBooking(bookingId).subscribe({
      next: (response) => {
        if (response.success && response.data.length > 0) {
          const payment = response.data[0];
          const refundAmount = booking.paid_amount * 0.8; // 80% refund

          this.paymentService.processRefund(payment.id, {
            refund_amount: refundAmount,
            refund_reason: 'Booking cancellation - 20% deduction applied'
          }).subscribe({
            next: (refundResponse) => {
              console.log('Refund processed:', refundResponse);
              alert(`Refund of ₹${refundAmount.toFixed(2)} processed successfully!`);
            },
            error: (refundError) => {
              console.error('Error processing refund:', refundError);
              alert('Refund processing failed. Please contact support.');
            }
          });
        }
      },
      error: (error) => {
        console.error('Error fetching payment for refund:', error);
      }
    });
  }

  closeCancelModal() {
    this.showCancelModal = false;
    this.selectedBooking = null;
    this.cancelError = '';
  }

  getBookingStatus(booking: Booking): string {
    const today = new Date();
    const startDate = new Date(booking.start_date);
    const endDate = new Date(booking.end_date);

    if (booking.status === 'cancelled') return 'Cancelled';
    if (booking.status === 'completed') return 'Completed';
    
    if (today < startDate) return 'Upcoming';
    if (today >= startDate && today <= endDate) return 'Ongoing';
    return 'Completed';
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Upcoming': return 'bg-blue-100 text-blue-700';
      case 'Ongoing': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-50 text-blue-700';
      case 'Cancelled': return 'bg-red-100 text-red-500';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  canChangeDates(booking: Booking): boolean {
    const today = new Date();
    const startDate = new Date(booking.start_date);
    const daysUntilBooking = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return booking.status === 'confirmed' && daysUntilBooking > 2;
  }

  canCancel(booking: Booking): boolean {
    const today = new Date();
    const startDate = new Date(booking.start_date);
    const daysUntilBooking = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return booking.status === 'confirmed' && daysUntilBooking >= 2;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatCurrency(amount: number): string {
    return `₹${amount.toFixed(2)}`;
  }

  getCarImage(booking: Booking): string {
    // First try to get image from the car object if it exists
    if (booking.car?.imageUrl) {
      return booking.car.imageUrl;
    }
    
    // If booking has car_image field
    if (booking.car_image) {
      return booking.car_image;
    }
    
    // If car object has an ID or booking has car_id, try to get from API
    const carId = booking.car?.id || booking.car_id;
    if (carId) {
      // Return a placeholder that will be handled by onImageError
      return `http://localhost:3000/api/cars/${carId}/images`;
    }
    
    // Fallback to default image
    return '/assets/images/default-car.jpg';
  }

  getCarName(booking: Booking): string {
    // First try to get name from the car object if it exists
    if (booking.car?.carName) {
      return booking.car.carName;
    }
    
    // If booking has car_name field
    if (booking.car_name) {
      return booking.car_name;
    }
    
    // If booking has car_id, try to construct a name
    if (booking.car_id) {
      return `Car #${booking.car_id}`;
    }
    
    // Fallback to generic name
    return 'Car';
  }

  // Method to ensure booking has all required data
  ensureBookingData(booking: Booking): Booking {
    return {
      ...booking,
      pickup_location: booking.pickup_location || 'Default Location',
      drop_location: booking.drop_location || 'Default Location',
      payment_status: booking.payment_status || 'pending',
      paid_amount: booking.paid_amount || 0,
      total_amount: booking.total_amount || 0,
      booking_type: booking.booking_type || 'self-drive',
      status: booking.status || 'confirmed',
      car_name: booking.car_name || `Car #${booking.car_id || 'Unknown'}`
    };
  }

  onImageError(event: any): void {
    const target = event.target as HTMLImageElement;
    const currentSrc = target.src;
    
    // If the current source is already the default image, don't change it
    if (currentSrc.includes('default-car.jpg')) {
      return;
    }
    
    // If it's an API URL that failed, try to fetch the actual image
    if (currentSrc.includes('/cars/') && currentSrc.includes('/images')) {
      const carIdMatch = currentSrc.match(/\/cars\/(\d+)\/images/);
      if (carIdMatch) {
        const carId = parseInt(carIdMatch[1]);
        
        // Use the car service to get the first image
        this.carService.getPublicCarImages(carId).subscribe({
          next: (response) => {
            if (response.images && response.images.length > 0) {
              // Get the first image
              const firstImage = response.images[0];
              if (firstImage.data) {
                target.src = firstImage.data;
                return;
              }
            }
            // If no images found, use default
            target.src = '/assets/images/default-car.jpg';
          },
          error: () => {
            // If API call fails, use default
            target.src = '/assets/images/default-car.jpg';
          }
        });
        return;
      }
    }
    
    // Fallback to default image
    target.src = '/assets/images/default-car.jpg';
  }
}