export interface Booking {
  id?: number;
  user_id: number;
  car_id: number;
  start_date: string; // YYYY-MM-DD format
  end_date: string; // YYYY-MM-DD format
  booking_date?: string;
  pickup_location?: string;
  drop_location?: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  payment_status: 'paid' | 'pending' | 'refunded';
  paid_amount: number;
  total_amount: number;
  payment_method?: 'UPI' | 'Card' | 'Cash' | 'Netbanking';
  booking_type?: 'one-way' | 'round-trip' | 'self-drive';
  cancellation_reason?: string;
  created_at?: string;
  updated_at?: string;
  
  // Additional fields for frontend display
  car_name?: string;
  car_image?: string;
  user_name?: string;
  user_email?: string;
  
  // Nested objects from backend
  car?: {
    id: number;
    carName: string;
    carType: string;
    year?: number;
    pricePerDay: number;
    imageUrl?: string;
    status: 'Available' | 'Rented' | 'Maintenance';
  };
  user?: {
    id: number;
    full_name: string;
    email: string;
  };
}

export interface CreateBookingRequest {
  user_id: number;
  car_id: number;
  start_date: string;
  end_date: string;
  pickup_location?: string;
  drop_location?: string;
  total_amount: number;
  payment_method?: 'UPI' | 'Card' | 'Cash' | 'Netbanking';
  booking_type?: 'one-way' | 'round-trip' | 'self-drive';
} 