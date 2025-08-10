import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContentSection {
  id?: number;
  section: string;
  title: string;
  subtitle: string;
  description: string;
  extendedDescription?: string;
  buttonText?: string;
  images?: string[];
  stats?: Array<{ value: string; label: string }>;
  steps?: Array<{ title: string; description: string; icon: string }>;
  testimonials?: Array<{
    car: string;
    author: string;
    rating: number;
    content: string;
    image: string;
  }>;
  links?: Array<{ text: string; url: string }>;
  copyright?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ContentResponse {
  success: boolean;
  data: ContentSection | ContentSection[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContentService {
  private apiUrl = `${environment.apiUrl}/content`;

  constructor(private http: HttpClient) {}

  // Get all content sections
  getAllContent(): Observable<ContentResponse> {
    return this.http.get<ContentResponse>(this.apiUrl);
  }

  // Get content by section
  getContentBySection(section: string): Observable<ContentResponse> {
    return this.http.get<ContentResponse>(`${this.apiUrl}/${section}`);
  }

  // Create or update content
  upsertContent(content: ContentSection): Observable<ContentResponse> {
    return this.http.post<ContentResponse>(this.apiUrl, content);
  }

  // Update specific section
  updateContent(section: string, content: ContentSection): Observable<ContentResponse> {
    return this.http.put<ContentResponse>(`${this.apiUrl}/${section}`, content);
  }

  // Delete content section
  deleteContent(section: string): Observable<ContentResponse> {
    return this.http.delete<ContentResponse>(`${this.apiUrl}/${section}`);
  }

  // Initialize default content
  initializeDefaultContent(): Observable<ContentResponse> {
    return this.http.post<ContentResponse>(`${this.apiUrl}/initialize`, {});
  }

  // Get About Us content specifically
  getAboutUsContent(): Observable<ContentResponse> {
    return this.getContentBySection('about');
  }

  // Update About Us content
  updateAboutUsContent(content: ContentSection): Observable<ContentResponse> {
    return this.updateContent('about', content);
  }
} 