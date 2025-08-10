import { Component, OnInit } from '@angular/core';
import { Injectable } from '@angular/core';
// Use shared ToastService instead of local implementation
import { ToastService } from '../shared/services/toast.service';
import { ToastComponent } from '../shared/toast/toast.component';
import { ConfirmCancelComponent } from '../shared/confrim-cancel/confrim-cancel.component';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ConfirmDeleteComponent } from '../shared/confirm-delete/confirm-delete.component';
import { ConfirmEditComponent } from '../shared/confirm-edit/confirm-edit.component';
import { BookingService } from '../../services/booking.service';
import { Booking } from '../../models/booking.model';

// Use the Booking interface from the model instead of local interface
// interface Booking {
//   id: string;
//   customerId: string;
//   carId: string;
//   customerName: string;
//   carModel: string;
//   startDate: Date;
//   endDate: Date;
//   bookingDate: Date;
//   pickupLocation: string;
//   dropLocation: string;
//   status: 'confirmed' | 'completed' | 'cancelled';
//   paymentStatus: 'paid' | 'pending' | 'refunded';
//   paidAmount: number;
//   totalAmount: number;
//   paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Netbanking';
//   bookingType?: 'one-way' | 'round-trip' | 'self-drive';
//   cancellationReason?: string;
// }

@Component({
  selector: 'app-manage-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDeleteComponent, ConfirmEditComponent, ConfirmCancelComponent, ToastComponent],
  templateUrl: './manage-booking.component.html',
  styleUrls: ['./manage-booking.component.css']
})
export class ManageBookingComponent implements OnInit {
  showCancelConfirmation = false;
  // Print booking details
  constructor(
    private fb: FormBuilder, 
    private toast: ToastService,
    private bookingService: BookingService
  ) {}

  printBooking(booking: Booking): void {
    const printContents = `
      <div style='font-family:sans-serif;padding:24px;'>
        <h2>Booking Details</h2>
        <hr/>
        <p><strong>Booking ID:</strong> ${booking.id}</p>
        <p><strong>User ID:</strong> ${booking.user_id}</p>
        <p><strong>Car ID:</strong> ${booking.car_id}</p>
        <p><strong>Status:</strong> ${booking.status}</p>
        <p><strong>Start Date:</strong> ${this.formatDate(new Date(booking.start_date))}</p>
        <p><strong>End Date:</strong> ${this.formatDate(new Date(booking.end_date))}</p>
        <p><strong>Duration:</strong> ${this.calculateDuration(new Date(booking.start_date), new Date(booking.end_date))}</p>
        <p><strong>Paid Amount:</strong> ₹${booking.paid_amount}</p>
      </div>
    `;
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Booking</title></head><body>');
      printWindow.document.write(printContents);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => printWindow.print(), 300);
      this.toast.show('Booking sent to printer!');
    } else {
      this.toast.show('Unable to open print window. Please allow popups.');
    }
  }
  // Helper for safe search input event
  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input?.value || '';
    this.filteredBookings = this.getFilteredBookings();
    this.currentPage = 1;
  }

  getFilteredBookings(): Booking[] {
    const term = (this.searchTerm || '').trim().toLowerCase();
    if (!term) {
      return [...this.bookings];
    }
    return this.bookings.filter((b: Booking) =>
      (b.id && b.id.toString().toLowerCase().includes(term)) ||
      (b.user_id && b.user_id.toString().toLowerCase().includes(term)) ||
      (b.car_id && b.car_id.toString().toLowerCase().includes(term))
    );
  }
  // Search
  searchTerm: string = '';

  // Booking data
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  currentPage = 1;
  itemsPerPage = 5;
  filterForm!: FormGroup;
  showBookingDetail = false;
  selectedBooking: Booking | null = null;
  showDeleteConfirmation = false;
  bookingToDelete: string | null = null;
  showEditConfirmation = false;
  editingBooking: Booking | null = null;
  editForm: FormGroup | null = null;

  // Duplicate constructor removed. ToastService is injected above.

  ngOnInit(): void {
    // Remove beforeunload confirmation logic
    this.filterForm = this.fb.group({
      timeRange: ['all', Validators.required],
      startDate: [null],
      endDate: [null]
    }, { validators: (form: FormGroup) => this.dateRangeValidator(form) });
    
    // Load bookings from localStorage (admin bookings + mock data)
    this.loadBookings();
    
    // Watch for changes in the filter form
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  private loadBookings(): void {
    // Load bookings from database
    console.log('🔍 Loading bookings from database...');
    
    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        console.log('✅ Loaded bookings from database:', bookings.length, 'total');
        // Keep dates as strings to match the Booking interface
        this.bookings = bookings;
        this.filteredBookings = [...this.bookings];
        console.log('📋 Processed bookings:', this.bookings);
      },
      error: (error) => {
        console.error('❌ Error loading bookings:', error);
        this.toast.show('Failed to load bookings from database');
        // Fallback to mock data if database fails
        const mockBookings = this.generateMockBookings();
        this.bookings = [...mockBookings];
        this.filteredBookings = [...this.bookings];
      }
    });
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }

  generateMockBookings(): Booking[] {
    const bookings: Booking[] = [];
    const statuses: ('confirmed' | 'completed' | 'cancelled')[] = ['confirmed', 'completed', 'cancelled'];
    const paymentStatuses: ('paid' | 'pending' | 'refunded')[] = ['paid', 'pending', 'refunded'];
    const paymentMethods: ('UPI' | 'Card' | 'Cash' | 'Netbanking')[] = ['UPI', 'Card', 'Cash', 'Netbanking'];
    const bookingTypes: ('one-way' | 'round-trip' | 'self-drive')[] = ['one-way', 'round-trip', 'self-drive'];
    for (let i = 1; i <= 25; i++) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 30));
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 10) + 1);
      const bookingDate = new Date(startDate);
      bookingDate.setDate(startDate.getDate() - Math.floor(Math.random() * 5));
      const paidAmount = Math.floor(Math.random() * 1000) + 100;
      const totalAmount = paidAmount + Math.floor(Math.random() * 500);
      bookings.push({
        id: i,
        user_id: Math.floor(Math.random() * 10) + 1,
        car_id: Math.floor(Math.random() * 10) + 1,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        booking_date: bookingDate.toISOString().split('T')[0],
        pickup_location: `Pickup Location ${i}`,
        drop_location: `Drop Location ${i}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        payment_status: paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)],
        paid_amount: paidAmount,
        total_amount: totalAmount,
        payment_method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        booking_type: bookingTypes[Math.floor(Math.random() * bookingTypes.length)],
        cancellation_reason: (Math.random() > 0.8 ? 'Customer requested cancellation' : undefined)
      });
    }
    return bookings;
  }

  dateRangeValidator(form: FormGroup) {
    const timeRange = form.get('timeRange')?.value;
    const startDate = form.get('startDate')?.value;
    const endDate = form.get('endDate')?.value;

    if (timeRange === 'custom') {
      if (!startDate || !endDate) {
        return { required: 'Both dates are required for custom range' };
      }
      if (new Date(startDate) > new Date(endDate)) {
        return { dateRange: 'End date cannot be before start date' };
      }
    }
    return null;
  }

  applyFilters() {
    let filtered = [...this.bookings];
    const { timeRange, startDate, endDate } = this.filterForm.value;

    if (timeRange === '7days') {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 7);
      filtered = filtered.filter(b => new Date(b.start_date) >= cutoffDate);
    } else if (timeRange === '30days') {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 30);
      filtered = filtered.filter(b => new Date(b.start_date) >= cutoffDate);
    } else if (timeRange === 'custom' && startDate && endDate) {
      filtered = filtered.filter(b => 
        new Date(b.start_date) >= new Date(startDate) && 
        new Date(b.start_date) <= new Date(endDate)
      );
    }

    this.filteredBookings = filtered;
    this.currentPage = 1; // Reset to first page when filters change
  }

  viewBooking(booking: Booking) {
    this.selectedBooking = booking;
    this.showBookingDetail = true;
  }

  // Edit booking: open a modal with a form to update booking details

  editBooking(booking: Booking) {
    this.editingBooking = { ...booking };
    this.editForm = this.fb.group({
      user_id: [booking.user_id, Validators.required],
      car_id: [booking.car_id, Validators.required],
      startDate: [booking.start_date, Validators.required],
      endDate: [booking.end_date, Validators.required],
      status: [booking.status, Validators.required],
      paidAmount: [booking.paid_amount, [Validators.required, Validators.min(0)]]
    }, { validators: this.dateRangeValidator });
  }

  saveEdit() {
    if (this.editForm && this.editForm.valid && this.editingBooking) {
      const updatedData = {
        ...this.editForm.value,
        start_date: this.editForm.value.startDate,
        end_date: this.editForm.value.endDate
      };

      this.bookingService.updateBooking(this.editingBooking.id!, updatedData).subscribe({
        next: (updatedBooking) => {
          console.log('✅ Booking updated in database:', updatedBooking);
          
          // Update in local arrays
          const idx = this.bookings.findIndex(b => b.id === updatedBooking.id);
          if (idx !== -1) {
            this.bookings[idx] = updatedBooking;
          }
          
          const fidx = this.filteredBookings.findIndex(b => b.id === updatedBooking.id);
          if (fidx !== -1) {
            this.filteredBookings[fidx] = updatedBooking;
          }
          
          this.editingBooking = null;
          this.editForm = null;
          this.toast.show('Booking updated successfully!');
        },
        error: (error) => {
          console.error('❌ Error updating booking:', error);
          this.toast.show('Failed to update booking');
        }
      });
    }
  }

  cancelEdit() {
    this.editingBooking = null;
    this.editForm = null;
    this.toast.show('Edit cancelled.');
  }

  confirmCancelEdit() {
    this.showCancelConfirmation = true;
  }

  formatDateInput(date: string): string {
    // Returns yyyy-MM-dd for input type="date"
    return date;
  }

  confirmDelete(bookingId: string) {
    this.bookingToDelete = bookingId;
    this.showDeleteConfirmation = true;
  }

  deleteBooking() {
    if (this.bookingToDelete) {
      const bookingId = parseInt(this.bookingToDelete);
      
      this.bookingService.deleteBooking(bookingId).subscribe({
        next: () => {
          console.log('✅ Booking deleted from database:', bookingId);
          
          // Remove from local arrays
          this.bookings = this.bookings.filter(b => b.id !== bookingId);
          this.filteredBookings = this.filteredBookings.filter(b => b.id !== bookingId);
          
          this.showDeleteConfirmation = false;
          this.toast.show('Booking deleted successfully!');
          this.bookingToDelete = null;
        },
        error: (error) => {
          console.error('❌ Error deleting booking:', error);
          this.toast.show('Failed to delete booking');
        }
      });
    }
  }

  cancelDelete() {
    this.showDeleteConfirmation = false;
    this.bookingToDelete = null;
  }

  closeDetail() {
    this.showBookingDetail = false;
    this.selectedBooking = null;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredBookings.length / this.itemsPerPage);
  }

  get paginatedBookings(): Booking[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredBookings.slice(startIndex, startIndex + this.itemsPerPage);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  formatDate(date: Date | string): string {
    if (typeof date === 'string') {
      return new Date(date).toLocaleDateString();
    }
    return new Date(date).toLocaleDateString();
  }

  formatBookingDate(date: string | undefined): string {
    if (!date) return '-';
    return this.formatDate(new Date(date));
  }

  formatStartDate(date: string): string {
    return this.formatDate(new Date(date));
  }

  formatEndDate(date: string): string {
    return this.formatDate(new Date(date));
  }

  calculateDurationFromStrings(startDate: string, endDate: string): string {
    return this.calculateDuration(new Date(startDate), new Date(endDate));
  }

  calculateDuration(start: Date, end: Date): string {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} day${days !== 1 ? 's' : ''}`;
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}