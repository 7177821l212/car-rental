// query.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Query } from '../models/query.model';

export interface QueryResponse {
  response: string;
  adminName?: string;
}

export interface QueryResponseResult {
  message: string;
  emailSent: boolean;
  query: {
    id: string;
    name: string;
    email: string;
    message: string;
    adminResponse: string;
    respondedAt: Date;
    respondedBy: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class QueryService {
  private apiUrl = `${environment.apiUrl}/admin/queries`;
  private unreadCount = 0;

  constructor(private http: HttpClient) { }

  private handleError(error: any): Observable<never> {
    console.error('Query Service Error:', error);
    let errorMessage = 'An error occurred while fetching queries';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 401) {
      errorMessage = 'Unauthorized. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'Access denied. Admin privileges required.';
    } else if (error.status === 404) {
      errorMessage = 'Queries not found.';
    }
    
    return throwError(() => new Error(errorMessage));
  }

  getQueries(): Observable<Query[]> {
    console.log('🌐 Fetching queries from:', this.apiUrl);
    
    return this.http.get<any>(this.apiUrl).pipe(
      map((response: any) => {
        console.log('🔍 Raw queries response:', response);
        
        let queries: any[] = [];
        
        // Handle nested array structure from backend
        if (Array.isArray(response) && response.length > 0 && Array.isArray(response[0])) {
          console.log('📊 Flattening nested array structure');
          queries = response[0];
        } else if (Array.isArray(response)) {
          console.log('✅ Response is already flat array');
          queries = response;
        } else if (response && response.data && Array.isArray(response.data)) {
          console.log('📦 Response has data property');
          queries = response.data;
        } else {
          console.log('⚠️ Unexpected response structure:', response);
          return [];
        }
        
        // Convert backend data to match frontend interface
        const processedQueries = queries.map(query => ({
          ...query,
          read: Boolean(query.read), // Convert number to boolean
          createdAt: new Date(query.createdAt) // Ensure createdAt is a Date object
        }));
        
        console.log('✅ Processed queries:', processedQueries);
        return processedQueries;
      }),
      catchError(this.handleError)
    );
  }

  markAsRead(queryId: string): Observable<any> {
    // return this.http.patch(`${this.apiUrl}/${queryId}/read`, {});
    return this.http.patch(`${this.apiUrl}/${queryId}/read`, { read: 1 }).pipe(
      catchError(this.handleError)
    );
  }

  markAsReplied(queryId: string): Observable<any> {
    // return this.http.patch(`${this.apiUrl}/${queryId}/replied`, {});
    return this.http.patch(`${this.apiUrl}/${queryId}/replied`, { replied: 1 }).pipe(
      catchError(this.handleError)
    );
  }

  sendResponse(queryId: string, responseData: QueryResponse): Observable<QueryResponseResult> {
    return this.http.post<QueryResponseResult>(`${this.apiUrl}/${queryId}/respond`, responseData).pipe(
      catchError(this.handleError)
    );
  }

  deleteQuery(queryId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${queryId}`).pipe(
      catchError(this.handleError)
    );
  }

  createQuery(data: { name: string; email: string; phone: string; message: string }): Observable<any> {
    return this.http.post(this.apiUrl, data).pipe(
      catchError(this.handleError)
    );
  }

  updateQueryStatus(queryId: string, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${queryId}/status`, { status }).pipe(
      catchError(this.handleError)
    );
  }

  getUnreadCount(): number {
    return this.unreadCount;
  }
}