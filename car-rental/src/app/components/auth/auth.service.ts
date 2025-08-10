import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';

export interface User {
  id: number; // <-- add this line
  email: string;
  role: 'admin' | 'customer';
  token?: string;
  refreshToken?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  /**
   * Check if current user has a specific role
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === role;
  }


  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('[AuthService] constructor called, service instantiated.');
    this.setupStorageListener();
    this.checkStoredAuth();
  }

    public setupDashboardLeaveConfirmation(enable: boolean) {
    if (enable) {
      window.onbeforeunload = (e: any) => {
        e.preventDefault();
        e.returnValue = '';
        return '';
      };
    } else {
      window.onbeforeunload = null;
    }
  }

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<any>('/api/auth/login', { username: email, password }).pipe(
      map(res => {
        console.log('🔍 Login response:', res);
        if (res && res.accessToken) {
          const userObj = {
            id: res.user.id,
            email: res.user.email,
            role: res.user.role,
            token: res.accessToken,
            refreshToken: res.refreshToken
          };
          console.log('✅ Storing user object:', userObj);
          this.currentUserSubject.next(userObj);
          // Store in localStorage for persistence
          localStorage.setItem('currentUser', JSON.stringify(userObj));
          return true;
        }
        console.log('❌ No accessToken in response');
        return false;
      }),
      catchError((error) => {
        console.error('❌ Login error:', error);
        return of(false);
      })
    );
  }

  /**
   * Logout method
   */
  logout(): void {
    console.log('[AuthService] logout() called.');
    this.setCurrentUser(null); // Clear in memory
    localStorage.removeItem('currentUser');
    window.location.replace('/login');
  }
  /**
   * Guard method to check authentication and redirect if not authenticated
   */
  requireAuth(): boolean {
    if (!this.isAuthenticated()) {
      window.location.replace('/login');
      return false;
    }
    return true;
  }


  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    let user = this.currentUserSubject.value;
    if (!user) {
      // Restore from localStorage if available
      const userStr = localStorage.getItem('currentUser');
      if (userStr) {
        try {
          user = JSON.parse(userStr);
          this.setCurrentUser(user);
        } catch {
          user = null;
        }
      }
    }
    
    return !!user && !!user.email;
  }

  /**
   * Check if current user is admin
   */
  isAdmin(): boolean {
    const admin = this.currentUserSubject.value;
    return !!admin && admin.role === 'admin';
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Get current user as observable
   */
  getCurrentUser$(): Observable<User | null> {
    return this.currentUser$;
  }

  /**
   * Private method to set current user
   */
  public setCurrentUser(user: User | null) {
    this.currentUserSubject.next(user);
  }

  /**
   * Clear session from all storages and subject
   */
  private clearSession(): void {
    this.setCurrentUser(null);
  }

  /**
   * Check if there's stored authentication data on app initialization
   */
  private checkStoredAuth(): void {
    // Restore from localStorage if available
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.setCurrentUser(user);
      } catch {
        this.setCurrentUser(null);
      }
    } else {
      this.setCurrentUser(null);
    }
  }


  /**
   * Register a new user (calls backend API)
   */
  register(data: any) {
    return this.http.post('/api/auth/register', data);
  }

  /**
   * Request password reset OTP
   */
  requestPasswordReset(email: string) {
    return this.http.post('/api/auth/request-password-reset', { email });
  }

  /**
   * Reset password with OTP
   */
  resetPasswordWithOtp(email: string, otp: string, newPassword: string) {
    return this.http.post('/api/auth/reset-password-with-otp', { email, otp, newPassword });
  }

  /**
   * Refresh token for admin users
   */
  refreshToken(): Observable<string> {
    const currentUser = this.getCurrentUser();
    if (!currentUser || !this.isAdmin()) {
      return throwError(() => new Error('Not an admin user'));
    }
    // Get refresh token from current user only
    const refreshToken = currentUser.refreshToken;
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }
    return this.http.post<any>('/api/auth/refresh-token', { refreshToken }).pipe(
      map((response) => {
        if (response && response.token) {
          // Update the current user with new token in memory only
          const updatedUser = { ...currentUser, token: response.token };
          this.setCurrentUser(updatedUser);
          return response.token;
        }
        throw new Error('Invalid refresh response');
      }),
      catchError((error) => {
        console.error('Token refresh failed:', error);
        this.logout();
        return throwError(() => error);
      })
    );
  }

  // Removed static admin credential validation. All authentication is now handled by the backend.

  /**
   * Setup storage listener for cross-tab logout
   */
  private setupStorageListener(): void {
    window.addEventListener('storage', (event) => {
      if (event.key === 'logout-event') {
        this.clearSession();
      }
    });
  }
}