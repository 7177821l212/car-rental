import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../services/booking.service';
import { CarService } from '../../../services/car.service';
import { Booking } from '../../../models/booking.model';

@Component({
  selector: 'app-my-bookings',
  imports: [CommonModule,FormsModule],
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css']
})
export class MyBookingsComponent implements OnInit {
  activeTab(): string {
    return 'bookings';
  }

  allBookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  loading = false;
  error = '';

  // Filter options
  statusFilter = 'all';
  dateFilter = 'all';
  searchTerm = '';

  // Available filter options
  statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  dateOptions = [
    { value: 'all', label: 'All Dates' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'ongoing', label: 'Ongoing' },
    { value: 'past', label: 'Past' }
  ];

  constructor(
    private bookingService: BookingService,
    private carService: CarService
  ) {}

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.loading = true;
    this.error = '';

    this.bookingService.getUserBookings().subscribe({
      next: (bookings) => {
        console.log('Loaded bookings:', bookings);
        console.log('Sample booking data:', bookings.length > 0 ? bookings[0] : 'No bookings');
        
        // Log each booking's details
        bookings.forEach((booking, index) => {
          console.log(`📋 Booking ${index + 1}:`, {
            id: booking.id,
            pickup_location: booking.pickup_location,
            drop_location: booking.drop_location,
            payment_status: booking.payment_status,
            paid_amount: booking.paid_amount,
            total_amount: booking.total_amount,
            booking_type: booking.booking_type,
            car_name: booking.car_name,
            car: booking.car
          });
        });
        
        this.allBookings = bookings;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading bookings:', error);
        this.error = 'Failed to load bookings. Please try again.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    let filtered = [...this.allBookings];

    // Apply status filter
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === this.statusFilter);
    }

    // Apply date filter
    if (this.dateFilter !== 'all') {
      const today = new Date();
      filtered = filtered.filter(booking => {
        const startDate = new Date(booking.start_date);
        const endDate = new Date(booking.end_date);

        switch (this.dateFilter) {
          case 'upcoming':
            return startDate > today;
          case 'ongoing':
            return startDate <= today && endDate >= today;
          case 'past':
            return endDate < today;
          default:
            return true;
        }
      });
    }

    // Apply search filter
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(booking => {
        const carName = this.getCarName(booking).toLowerCase();
        const pickupLocation = (booking.pickup_location || '').toLowerCase();
        const dropLocation = (booking.drop_location || '').toLowerCase();
        
        return carName.includes(search) || 
               pickupLocation.includes(search) || 
               dropLocation.includes(search);
      });
    }

    this.filteredBookings = filtered;
  }

  onStatusFilterChange() {
    this.applyFilters();
  }

  onDateFilterChange() {
    this.applyFilters();
  }

  onSearchChange() {
    this.applyFilters();
  }

  clearFilters() {
    this.statusFilter = 'all';
    this.dateFilter = 'all';
    this.searchTerm = '';
    this.applyFilters();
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

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatCurrency(amount: number): string {
    return `₹${amount.toFixed(2)}`;
  }

  cancelBooking(bookingId: number) {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.cancelBooking(bookingId, 'Cancelled by user').subscribe({
        next: (cancelledBooking) => {
          // Update the booking in the list
          const index = this.allBookings.findIndex(b => b.id === bookingId);
          if (index !== -1) {
            this.allBookings[index] = cancelledBooking;
            this.applyFilters();
          }
          alert('Booking cancelled successfully!');
        },
        error: (error) => {
          console.error('Error cancelling booking:', error);
          alert('Failed to cancel booking. Please try again.');
        }
      });
    }
  }

  extendBooking(bookingId: number) {
    alert('Extend booking functionality will be implemented soon!');
  }

  getBookingCount(): number {
    return this.filteredBookings.length;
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
