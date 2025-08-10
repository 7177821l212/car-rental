import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class HeaderComponent implements OnInit {
  pageTitle = 'Dashboard';
  pageIcon = 'dashboard';

  constructor(private router: Router) {
    // ...existing code...
  }

  ngOnInit() {
    this.setPageTitle(this.router.url);
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.setPageTitle(event.urlAfterRedirects);
      }
    });
  }

  setPageTitle(url: string) {
    // Map route paths to titles and icons
    if (url.includes('dashboard')) {
      this.pageTitle = 'Dashboard';
      this.pageIcon = 'dashboard';
    } else if (url.includes('car-management')) {
      this.pageTitle = 'Car Management';
      this.pageIcon = 'car';
    } else if (url.includes('customer-management')) {
      this.pageTitle = 'Customer Management';
      this.pageIcon = 'users';
    } else if (url.includes('feedback-management')) {
      this.pageTitle = 'Feedback Management';
      this.pageIcon = 'feedback';
    } else if (url.includes('report-management')) {
      this.pageTitle = 'Report Management';
      this.pageIcon = 'report';
    } else if (url.includes('content-management')) {
      this.pageTitle = 'Content Management';
      this.pageIcon = 'content';
    } else if (url.includes('help-center')) {
      this.pageTitle = 'Help Center';
      this.pageIcon = 'help';
    } else if (url.includes('manage-booking')) {
      this.pageTitle = 'Manage Booking';
      this.pageIcon = 'booking';
    } else if (url.includes('payment-management')) {
      this.pageTitle = 'Payment Management';
      this.pageIcon = 'payment';
    } else {
      this.pageTitle = 'Dashboard';
      this.pageIcon = 'dashboard';
    }
  }
  showNotificationDropdown = false;
  showProfileDropdown = false;
  showSettingsModal = false;
  showResetPasswordModal = false;
  showChangeModeModal = false;
  selectedMode: string = 'light';
  
  adminUser = {
    name: 'Admin User',
    email: 'admin@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=111827&color=fff',
    role: 'Administrator',
    active: true,
    phone: '9150454552',
    location: 'Coimbatore'
  };
  notificationsEnabled: boolean = true;

  toggleNotifications() {
    this.notificationsEnabled = !this.notificationsEnabled;
    // Optionally persist this setting or call an API
    console.log('Notifications enabled:', this.notificationsEnabled);
  }
  
  lastLoginTime = new Date(); // Set to current time for demo purposes

  toggleNotificationDropdown(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.showNotificationDropdown = !this.showNotificationDropdown;
    if (this.showNotificationDropdown) {
      this.showProfileDropdown = false;
    }
  }

  toggleProfileDropdown(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.showProfileDropdown = !this.showProfileDropdown;
    if (this.showProfileDropdown) {
      this.showNotificationDropdown = false;
    }
  }

  openSettings(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.showSettingsModal = true;
    this.showProfileDropdown = false;
  }

  closeSettings() {
    this.showSettingsModal = false;
    this.showResetPasswordModal = false;
    this.showChangeModeModal = false;
  }

  resetPassword() {
    this.showResetPasswordModal = true;
    this.showSettingsModal = false;
  }

  closeResetPasswordModal() {
    this.showResetPasswordModal = false;
  }

  submitResetPassword() {
    // Implement password reset logic here
    console.log('Password reset submitted');
    this.showResetPasswordModal = false;
  }

  changeMode() {
    this.showChangeModeModal = true;
    this.showSettingsModal = false;
  }

  closeChangeModeModal() {
    this.showChangeModeModal = false;
  }

  submitChangeMode(mode: string) {
    // Implement mode change logic here
    console.log(`Mode changed to: ${mode}`);
    this.showChangeModeModal = false;
    this.selectedMode = mode;
  }

  openHelpCentre() {
    window.location.href = '/admin/help-center';
  }

  handleNotificationClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    // Add your notification click logic here
    console.log('Notification item clicked');
    this.showNotificationDropdown = false;
  }

  handleProfileLinkClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    // Show profile details in a modal or popup
    this.showProfileDropdown = false;
    this.showProfileModal = true;
  }

  showProfileModal = false;
  closeProfileModal() {
    this.showProfileModal = false;
  }

  // Logout modal and logic now handled in admin-layout
  handleSignOutClick(event: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    // For demo: redirect to login or emit event. In real app, call AuthService.logout()
    window.location.href = '/admin/login';
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!(event.target as HTMLElement).closest('.relative')) {
      this.showNotificationDropdown = false;
      this.showProfileDropdown = false;
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent) {
    this.showNotificationDropdown = false;
    this.showProfileDropdown = false;
    this.showSettingsModal = false;
    this.showResetPasswordModal = false;
    this.showChangeModeModal = false;
  }
}