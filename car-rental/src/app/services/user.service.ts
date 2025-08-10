import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

export interface UserProfile {
  id?: number;
  username: string;
  full_name: string;
  email: string;
  mobile?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  preferred_language?: string;
  date_of_birth?: string;
  payment_method?: string;
  pickup_location?: string;
  role?: string;
  status?: string;
  profile_picture?: string;
  created_at?: string;
  updated_at?: string;
  aadhaarNumber?: string;
  aadhaarDownloadUrl?: string;
  drivingLicenseNo?: string;
  dlProofUrl?: string;
  verification_status?: string;
  verification_date?: string;
  aadhaar_verified?: boolean;
  dl_verified?: boolean;
}

export interface AddressUpdate {
  address: string;
  city: string;
  state: string;
  pincode: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private API_URL = `${environment.apiUrl}/users`;
  private ADMIN_API_URL = `${environment.apiUrl}/admin/customers`;

  constructor(private http: HttpClient) { }

  // Admin methods for customer management
  getCustomers(): Observable<User[]> {
    return this.http.get<User[]>(this.ADMIN_API_URL);
  }

  getUserCount(): Observable<number> {
    return this.http.get<{ count: number }>(`${this.ADMIN_API_URL}/count`).pipe(
      map(res => res.count)
    );
  }

  // User profile methods
  getProfile(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/profile`);
  }

  getCurrentUser(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API_URL}/profile`);
  }

  // Update user profile
  updateProfile(userData: Partial<UserProfile>): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/profile`, userData);
  }

  // Update user address specifically
  updateAddress(addressData: AddressUpdate): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.API_URL}/address`, addressData);
  }

  // Get user by ID
  getUserById(id: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.API_URL}/${id}`);
  }

  // Update user by ID
  updateUserById(id: number, userData: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.API_URL}/${id}`, userData);
  }

  uploadProfilePicture(formData: FormData): Observable<any> {
    return this.http.post(`${environment.apiUrl}/profile/picture`, formData, {
      headers: {
        // Don't set Content-Type header for FormData, let the browser set it with boundary
      }
    });
  }

  // Handle errors
  private handleError(error: any): Observable<never> {
    console.error('User service error:', error);
    throw error;
  }
} 