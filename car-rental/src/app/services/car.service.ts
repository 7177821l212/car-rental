import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Car {
  id: number;
  carName: string;
  carNumber: string;
  carType: string;
  seats: number;
  transmission: string;
  fuelType: string;
  color?: string;
  mileage?: string;
  year?: number;
  pricePerDay: number;
  imageUrl?: string;
  status: string;
  lastMaintenance?: string;
  insuranceExpiry?: string;
  totalTrips: number;
  thumbnail?: string; 

}

export interface CarResponse {
  cars: Car[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface CarStats {
  totalCars: number;
  availableCars: number;
  rentedCars: number;
  maintenanceCars: number;
  averagePrice: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private readonly API_URL = `${environment.apiUrl}/admin/cars`;
  private readonly STATS_URL = `${environment.apiUrl}/admin/cars/stats`;

  constructor(private http: HttpClient) {}

  private handleError(error: any): Observable<never> {
    console.error('API Error:', error);
    let errorMessage = 'An error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 401) {
      errorMessage = 'Unauthorized. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'Access denied. Admin privileges required.';
    } else if (error.status === 404) {
      errorMessage = 'Resource not found.';
    } else if (error.status === 409) {
      errorMessage = error.error?.message || 'Resource already exists.';
    } else if (error.status === 422) {
      errorMessage = error.error?.message || 'Validation failed.';
    }
    
    return throwError(() => new Error(errorMessage));
  }

  // Get all cars with pagination and filtering
  getCars(
    page: number = 1,
    limit: number = 10,
    search?: string,
    carType?: string,
    status?: string
  ): Observable<CarResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (search) params = params.set('search', search);
    if (carType) params = params.set('carType', carType);
    if (status) params = params.set('status', status);

    // Get admin token from localStorage
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }

    return this.http.get<CarResponse>(this.API_URL, { params, headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Get single car by ID (admin endpoint)
  getCarById(id: number): Observable<Car> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.get<Car>(`${this.API_URL}/${id}`, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Get single car by ID (public endpoint)
  getPublicCarById(id: number): Observable<Car> {
    return this.http.get<Car>(`${environment.apiUrl}/cars/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Create new car
  createCar(car: Omit<Car, 'id' | 'totalTrips'>): Observable<Car> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.post<Car>(this.API_URL, car, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Update car
  updateCar(id: number, car: Partial<Car>): Observable<Car> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.put<Car>(`${this.API_URL}/${id}`, car, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Delete car
  deleteCar(id: number): Observable<{ message: string }> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Update car status
  updateCarStatus(id: number, status: string): Observable<Car> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.patch<Car>(`${this.API_URL}/${id}/status`, { status }, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Get car statistics
  getCarStats(): Observable<CarStats> {
    console.log('🌐 Making API call to:', this.STATS_URL);
    
    // Get admin token from localStorage
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.get<CarStats>(this.STATS_URL, { headers }).pipe(
      catchError((error) => {
        console.error('❌ Car stats API error:', error);
        return this.handleError(error);
      })
    );
  }

  // Upload multiple images for a car
  uploadCarImages(carId: number, files: File[]): Observable<any> {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.post(`${this.API_URL}/${carId}/images`, formData, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Fetch all images for a car
  getCarImages(carId: number): Observable<{ images: { id: number, image_type: string, data: string }[] }> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.get<{ images: { id: number, image_type: string, data: string }[] }>(`${this.API_URL}/${carId}/images`, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Delete a car image by image ID
  deleteCarImage(imageId: number): Observable<{ message: string }> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.delete<{ message: string }>(`${this.API_URL}/images/${imageId}`, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  // Validate car number format (Indian format)
  validateCarNumber(carNumber: string): boolean {
    const carNumberRegex = /^[A-Z]{2}\d{2}[A-Z]{1,3}\d{1,4}$/i;
    return carNumberRegex.test(carNumber.trim());
  }

  // Get car types for dropdown
  getCarTypes(): string[] {
    return ['Sedan', 'SUV', 'Hatchback', 'MUV', 'Luxury', 'Sports', 'Electric', 'Hybrid'];
  }

  // Get transmission types
  getTransmissionTypes(): string[] {
    return ['Manual', 'Automatic', 'CVT', 'DCT'];
  }

  // Get fuel types
  getFuelTypes(): string[] {
    return ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
  }

  // Get status options
  getStatusOptions(): string[] {
    return ['Available', 'Rented', 'Maintenance'];
  }

  // Get total car count
  getCarCount(): Observable<number> {
    const adminToken = localStorage.getItem('adminToken');
    const headers = new HttpHeaders();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    
    return this.http.get<{ count: number }>(`${environment.apiUrl}/admin/cars/count`, { headers }).pipe(
      map(res => res.count),
      catchError(this.handleError)
    );
  }

  // Public endpoint for available cars (for guests)
  getAvailableCars(
    page: number = 1,
    limit: number = 10,
    search?: string,
    carType?: string,
    status?: string
  ): Observable<CarResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    if (search) params = params.set('search', search);
    if (carType) params = params.set('carType', carType);
    if (status) params = params.set('status', status);
    return this.http.get<CarResponse>(`${environment.apiUrl}/cars/available`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  // Public endpoint for car images (for guests and customers)
  getPublicCarImages(carId: number) {
    return this.http.get<{ images: any[] }>(`${environment.apiUrl}/cars/${carId}/images`).pipe(
      catchError(this.handleError)
    );
  }
}