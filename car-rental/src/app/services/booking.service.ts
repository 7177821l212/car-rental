import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Booking, CreateBookingRequest } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);
  private API_URL = environment.apiUrl;

  /**
   * Get all bookings for the current user
   */
  getUserBookings(): Observable<Booking[]> {
    console.log('🔍 Fetching user bookings from:', `${this.API_URL}/bookings/user`);
    
    return this.http.get<any>(`${this.API_URL}/bookings/user`).pipe(
      map(response => {
        console.log('📦 Raw response:', response);
        
        // Handle different response structures
        let bookings = [];
        if (response.success && response.data) {
          bookings = response.data;
        } else if (Array.isArray(response)) {
          bookings = response;
        } else if (response.data) {
          bookings = response.data;
        } else {
          bookings = response;
        }
        
        console.log('✅ Processed bookings:', bookings);
        
        // Ensure all bookings have the required fields with proper defaults
        return bookings.map((booking: any) => ({
          id: booking.id,
          user_id: booking.user_id,
          car_id: booking.car_id,
          start_date: booking.start_date,
          end_date: booking.end_date,
          booking_date: booking.booking_date || booking.created_at,
          pickup_location: booking.pickup_location || 'Default Location',
          drop_location: booking.drop_location || 'Default Location',
          status: booking.status || 'confirmed',
          payment_status: booking.payment_status || 'pending',
          paid_amount: booking.paid_amount || 0,
          total_amount: booking.total_amount || 0,
          payment_method: booking.payment_method,
          booking_type: booking.booking_type || 'self-drive',
          cancellation_reason: booking.cancellation_reason,
          created_at: booking.created_at,
          updated_at: booking.updated_at,
          
          // Car data
          car_name: booking.car_name || booking.car?.carName || `Car #${booking.car_id || 'Unknown'}`,
          car_image: booking.car_image || booking.car?.imageUrl,
          car: booking.car,
          
          // User data
          user_name: booking.user_name || booking.user?.full_name,
          user_email: booking.user_email || booking.user?.email,
          user: booking.user
        }));
      })
    );
  }

  /**
   * Get a specific booking by ID
   */
  getBookingById(bookingId: number): Observable<Booking> {
    return this.http.get<any>(`${this.API_URL}/bookings/${bookingId}`).pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Create a new booking
   */
  createBooking(bookingData: CreateBookingRequest): Observable<Booking> {
    return this.http.post<Booking>(`${this.API_URL}/bookings`, bookingData);
  }

  /**
   * Update booking status
   */
  updateBookingStatus(bookingId: number, status: string): Observable<Booking> {
    return this.http.patch<Booking>(`${this.API_URL}/bookings/${bookingId}/status`, { status });
  }

  /**
   * Cancel a booking
   */
  cancelBooking(bookingId: number, reason?: string): Observable<Booking> {
    return this.http.patch<any>(`${this.API_URL}/bookings/${bookingId}/cancel`, { 
      reason: reason || 'Cancelled by user' 
    }).pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Get booking statistics for the current user
   */
  getBookingStats(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/bookings/stats`);
  }

  /**
   * Get all bookings (admin only)
   */
  getAllBookings(): Observable<Booking[]> {
    return this.http.get<any>(`${this.API_URL}/bookings`).pipe(
      map(response => {
        console.log('📦 Raw getAllBookings response:', response);
        const bookings = response.data || response;
        console.log('✅ Processed getAllBookings:', bookings);
        return bookings;
      })
    );
  }

  /**
   * Get top 4 recent bookings for admin dashboard (admin only)
   */
  getRecentBookings(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/bookings/recent`);
  }

  /**
   * Update booking details
   */
  updateBooking(bookingId: number, bookingData: Partial<Booking>): Observable<Booking> {
    return this.http.put<any>(`${this.API_URL}/bookings/${bookingId}`, bookingData).pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Delete booking (admin only)
   */
  deleteBooking(bookingId: number): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/bookings/${bookingId}`);
  }
} 