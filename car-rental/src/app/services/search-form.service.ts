import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SearchFormData {
  pickup_city: string;
  drop_city: string;
  pickup_date: string; // 'YYYY-MM-DD'
  drop_date: string;
}

@Injectable({
  providedIn: 'root'
})
export class SearchFormService {
  private apiUrl = '/api/search-form';

  constructor(private http: HttpClient) {}

  submitSearchForm(data: SearchFormData): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  getLatestSearchForm(): Observable<SearchFormData> {
    return this.http.get<SearchFormData>(`${this.apiUrl}/latest`);
  }
} 