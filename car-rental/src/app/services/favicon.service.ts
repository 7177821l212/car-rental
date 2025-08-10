import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FaviconService {

  constructor(private router: Router) {
    this.initializeFaviconListener();
  }

  private initializeFaviconListener(): void {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updateFavicon(event.url);
    });
  }

  private updateFavicon(url: string): void {
    let faviconPath: string;
    let faviconType: string;

    // Check if current route is admin route
    if (this.isAdminRoute(url)) {
      faviconPath = '/assets/admin-favicon.svg';
      faviconType = 'admin';
    } else {
      faviconPath = '/assets/user-favicon.svg';
      faviconType = 'user';
    }

    console.log(`🔄 Switching favicon to ${faviconType} for route: ${url}`);
    this.setFavicon(faviconPath);
  }

  private isAdminRoute(url: string): boolean {
    const adminRoutes = [
      '/admin',
      '/dashboard',
      '/payment-management',
      '/customer-management',
      '/car-management',
      '/booking-management',
      '/queries-list',
      '/report-management',
      '/content-management'
    ];
    
    return adminRoutes.some(route => url.includes(route));
  }

  private setFavicon(path: string): void {
    // Remove existing favicon links
    const existingLinks = document.querySelectorAll('link[rel*="icon"]');
    existingLinks.forEach(link => link.remove());

    // Create new favicon link
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = path;
    document.head.appendChild(link);
  }

  // Method to manually set favicon (can be called from components)
  public setUserFavicon(): void {
    console.log('👤 Setting user favicon');
    this.setFavicon('/assets/user-favicon.svg');
  }

  public setAdminFavicon(): void {
    console.log('👑 Setting admin favicon');
    this.setFavicon('/assets/admin-favicon.svg');
  }
} 