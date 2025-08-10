import { Component, signal, OnInit } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../auth/auth.service';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { UserService } from '../../../../services/user.service';
import { FaviconService } from '../../../../services/favicon.service';

@Component({
  selector: 'app-user-layout',
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.css'],
  imports: [RouterOutlet,CommonModule,RouterLink]
})
export class UserLayoutComponent implements OnInit {
  showMobileSidebar = false;
  showUserMenu = false;
  showLogoutConfirm = false;
  isLoggingOut = false;
  darkMode = signal(false);
  profileCompletion = 70;
  profileImage = '/assets/default-profile.png'; // Default image path with leading slash

  // User profile data
  fullName: string = '';
  userName: string = '';
  userEmail: string = '';
  lastLogin: Date = new Date();
  userRole: string = '';

  constructor(
    private authService: AuthService, 
    private router: Router, 
    private http: HttpClient,
    private userService: UserService,
    private faviconService: FaviconService
  ) {
    // Load user details from localStorage
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log('Loaded user from localStorage:', user);
        this.userRole = user.role;
        this.userEmail = user.email || '';
        this.userName = user.username || '';
        
        // Set profile image if available
        if (user.profile_picture) {
          this.profileImage = user.profile_picture;
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
        this.fullName = '';
        this.userName = '';
        this.userEmail = '';
        this.lastLogin = new Date();
        this.userRole = '';
      }
    }
  }

  ngOnInit() {
    // Set user favicon for user pages
    this.faviconService.setUserFavicon();
    
    // Load full user profile data
    this.loadUserProfile();
  }

  loadUserProfile() {
    if (this.userRole === 'customer') {
      this.userService.getProfile().subscribe({
        next: (profile: any) => {
          console.log('User profile loaded:', profile);
          this.fullName = profile.full_name || '';
          this.userName = profile.username || '';
          this.userEmail = profile.email || '';
          
          // Update profile image if available
          if (profile.profile_picture) {
            this.profileImage = profile.profile_picture;
          }
        },
        error: (error: any) => {
          console.error('Error loading user profile:', error);
        }
      });
    }
  }

  // Handle profile image error
  onProfileImageError(event: any) {
    // Fallback to a data URL for a simple avatar icon
    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NS45NTQzIDMxLjQ1NDMgNTQuNSA0NSA1NEg1NUM2OC41NDU3IDU0LjUgODAgNjUuOTU0MyA4MCA4MFY4NUgyMFY4MFoiIGZpbGw9IiM5QjlCQTAiLz4KPC9zdmc+';
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu() {
    this.showUserMenu = false;
  }

  confirmLogout() {
    this.showLogoutConfirm = true;
    this.closeUserMenu();
  }

  cancelLogout() {
    this.showLogoutConfirm = false;
  }

  performLogout() {
    this.isLoggingOut = true;
    setTimeout(() => {
      this.isLoggingOut = false;
      this.showLogoutConfirm = false;
      this.authService.logout();
    }, 1200);
  }

  toggleDarkMode() {
    this.darkMode.update(mode => !mode);
    document.documentElement.classList.toggle('dark', this.darkMode());
    localStorage.setItem('darkMode', this.darkMode().toString());
  }

  isActive(route: string): boolean {
    return this.router.url.includes(route);
  }
}