import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CarStatusUpdate {
  success: boolean;
  message: string;
  timestamp: string;
}

export interface CarNeedingUpdate {
  id: number;
  car_name: string;
  car_number: string;
  status: string;
  end_date: string;
  booking_status: string;
}

@Injectable({
  providedIn: 'root'
})
export class CarStatusService {

  private baseUrl = '/api/car-status';

  constructor(private http: HttpClient) { }

  /**
   * Update all car statuses based on rental periods
   */
  updateAllCarStatuses(): Observable<CarStatusUpdate> {
    return this.http.post<CarStatusUpdate>(`${this.baseUrl}/update-all`, {});
  }

  /**
   * Update status for a specific car
   */
  updateCarStatus(carId: number): Observable<CarStatusUpdate> {
    return this.http.post<CarStatusUpdate>(`${this.baseUrl}/update/${carId}`, {});
  }

  /**
   * Get cars that need status updates
   */
  getCarsNeedingUpdate(): Observable<{ success: boolean; data: CarNeedingUpdate[]; count: number; timestamp: string }> {
    return this.http.get<{ success: boolean; data: CarNeedingUpdate[]; count: number; timestamp: string }>(`${this.baseUrl}/needing-update`);
  }
} 