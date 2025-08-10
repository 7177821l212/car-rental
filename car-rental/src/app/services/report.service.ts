import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CustomerReportData {
  id: number;
  name: string;
  username: string;
  address: string;
  paid: number;
  due: number;
  registrationDate: string;
  mobile: string;
  email: string;
  status: string;
  lastRental: string;
  totalTrips: number;
  aadhaarStatus: string;
  dlStatus: string;
}

export interface RevenueReportData {
  date: string;
  amount: number;
  bookings: number;
}

export interface BookingReportData {
  id: number;
  customerName: string;
  carName: string;
  carType: string;
  bookingDate: string;
  pickupDate: string;
  returnDate: string;
  status: string;
  paymentStatus: string;
  amount: number;
  pricePerDay: number;
}

export interface ReportResponse<T> {
  success: boolean;
  data: T[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalRevenue?: number;
  totalBookings?: number;
  period?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private API_URL = environment.apiUrl;

  // Customer Report
  getCustomerReport(params: {
    searchTerm?: string;
    statusFilter?: string;
    aadhaarStatusFilter?: string;
    dlStatusFilter?: string;
    fromDate?: string;
    toDate?: string;
    sortField?: string;
    sortDirection?: string;
    page?: number;
    pageSize?: number;
  }): Observable<ReportResponse<CustomerReportData>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return this.http.get<ReportResponse<CustomerReportData>>(
      `${this.API_URL}/admin/reports/customers?${queryParams.toString()}`
    );
  }

  // Revenue Report
  getRevenueReport(params: {
    period?: string;
    month?: string;
    year?: string;
    fromDate?: string;
    toDate?: string;
  }): Observable<ReportResponse<RevenueReportData>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return this.http.get<ReportResponse<RevenueReportData>>(
      `${this.API_URL}/admin/reports/revenue?${queryParams.toString()}`
    );
  }

  // Booking Report
  getBookingReport(params: {
    searchTerm?: string;
    statusFilter?: string;
    paymentStatusFilter?: string;
    carTypeFilter?: string;
    fromDate?: string;
    toDate?: string;
    sortField?: string;
    sortDirection?: string;
    page?: number;
    pageSize?: number;
  }): Observable<ReportResponse<BookingReportData>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    return this.http.get<ReportResponse<BookingReportData>>(
      `${this.API_URL}/admin/reports/bookings?${queryParams.toString()}`
    );
  }
} 