import { Component, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService, User } from '../../auth/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  imports: [RouterLink, CommonModule, FormsModule]
})
export class HeaderComponent implements OnInit {
  isMenuOpen = false;
  activeSection: string = 'home';
  sections = ['home', 'about', 'how-it-works', 'testimonials', 'contact'];

  // Add for user name and dropdown
  userName: string = '';
  isAccountDropdownOpen: boolean = false;
  showLogoutConfirm: boolean = false;
  isLoggingOut: boolean = false;

  // Search modal properties
  showSearchModal: boolean = false;

  currentUser: User | null = null;

  private storageListener: any;
  constructor(public authService: AuthService, private router: Router) {}
  /**
   * Called when Login/Signup is clicked. If already logged in, show message or redirect to dashboard.
   */
  onLoginClick() {
    // Always redirect to login page, regardless of session
    this.router.navigate(['/login']);
  }

  getUserNameFromLocalStorage(): string {
    const usersStr = localStorage.getItem('users');
    if (usersStr) {
      try {
        const users = JSON.parse(usersStr);
        if (Array.isArray(users) && users.length > 0) {
          const lastUser = users[users.length - 1];
          return lastUser.username || lastUser.full_name || '';
        }
      } catch {}
    }
    return '';
  }
  navigateToSection(section: string) {
    this.isMenuOpen = false;
    const scrollToSmooth = (targetY: number, duration = 800) => {
      const startY = window.scrollY || window.pageYOffset;
      const diff = targetY - startY;
      const adjustedDuration = Math.min(duration, Math.abs(diff) / 2); // Adjust duration based on distance
      let start: number | null = null;
      function step(timestamp: number) {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / adjustedDuration, 1);
        window.scrollTo(0, startY + diff * progress);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      }
      window.requestAnimationFrame(step);
    };

    if (section === 'home') {
      scrollToSmooth(0, 1000); // slower for top
      this.activeSection = 'home';
      return;
    }
    const element = document.getElementById(section);
    if (element) {
      // Get the header height dynamically for accurate offset
      const header = document.querySelector('header');
      let offset = 0;
      if (header) {
        offset = (header as HTMLElement).offsetHeight;
      }
      const y = element.getBoundingClientRect().top + window.scrollY - offset;
      scrollToSmooth(y, 900);
      this.activeSection = section;
    }
  }

  ngOnInit() {
    this.checkActiveSection();
    this.loadUserName();
    // Subscribe to user changes
    this.authService.getCurrentUser$().subscribe(user => {
      this.currentUser = user;
    });
    // Listen for login/logout events from other tabs/pages
    this.storageListener = (event: StorageEvent) => {
      if (event.key === 'logout-event') {
        // Clear userName and close dropdown on logout
        this.userName = '';
        this.isAccountDropdownOpen = false;
        // Optionally, redirect to login if not already there
        if (window.location.pathname !== '/login') {
          window.location.replace('/login');
        }
      }
      if (event.key === 'login-event') {
        this.loadUserName();
      }
      if (event.key === 'userProfile' || event.key === 'users') {
        this.loadUserName();
      }
    };
    window.addEventListener('storage', this.storageListener);
  }

  ngOnDestroy() {
    if (this.storageListener) {
      window.removeEventListener('storage', this.storageListener);
    }
  }

  // Helper to load userName from storage
  loadUserName() {
    const userProfileStr = localStorage.getItem('userProfile');
    let userProfile: any = null;
    if (userProfileStr) {
      try { userProfile = JSON.parse(userProfileStr); } catch {}
    }
    if (!userProfile) {
      // fallback to users array
      const usersStr = localStorage.getItem('users');
      if (usersStr) {
        try {
          const users = JSON.parse(usersStr);
          if (Array.isArray(users) && users.length > 0) {
            userProfile = users[users.length - 1];
          }
        } catch {}
      }
    }
    this.userName = userProfile?.userName || userProfile?.fullName || userProfile?.full_name || userProfile?.username || '';
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  // Account dropdown logic
  toggleAccountDropdown() {
    this.isAccountDropdownOpen = !this.isAccountDropdownOpen;
  }
  closeAccountDropdown() {
    this.isAccountDropdownOpen = false;
  }

  // Logout confirmation modal logic
  openLogoutConfirm() {
    this.showLogoutConfirm = true;
    this.closeAccountDropdown();
  }
  cancelLogout() {
    this.showLogoutConfirm = false;
  }
  performLogout() {
    // Only clear user session, not admin
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('currentUser');
    this.authService.setCurrentUser(null);
    // Optionally, redirect to login or home
    window.location.href = '/login';
  }

  @HostListener('window:scroll', ['$event'])
  onScroll() {
    this.checkActiveSection();
  }

  checkActiveSection() {
    const sections = ['home', 'about', 'how-it-works', 'testimonials', 'contact'];
    const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;

    for (const section of sections) {
      const element = document.getElementById(section);
      if (element) {
        const offsetTop = element.offsetTop;
        const offsetHeight = element.offsetHeight;

        if (scrollPosition >= offsetTop - 100 && scrollPosition < offsetTop + offsetHeight - 100) {
          this.activeSection = section;
          break;
        }
      }
    }
  }

  get isUserSession(): boolean {
    // Only show user header if a user session exists and NO admin session exists
    const userSession = sessionStorage.getItem('currentUser');
    const adminSession = sessionStorage.getItem('adminCurrentUser');
    return !!userSession && !adminSession;
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  logout() {
    this.authService.logout();
  }

  // Search modal methods
  openSearchModal() {
    this.showSearchModal = true;
  }

  closeSearchModal() {
    this.showSearchModal = false;
  }
}