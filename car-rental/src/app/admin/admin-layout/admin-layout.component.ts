import { Component, ViewChild, OnInit } from '@angular/core';
// import { HeaderComponent } from '../header/header.component';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { AuthService } from '../../components/auth/auth.service';
import { ToastService } from '../shared/services/toast.service';
import { FaviconService } from '../../services/favicon.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
  imports: [RouterOutlet, RouterModule, CommonModule, FormsModule]
})

export class AdminLayoutComponent implements OnInit {
  showWelcomePopup = true;

  // Sidebar state for mobile
  showSidebar = false;

  // Logout modal state
  showLogoutConfirm = false;
  showLogoutLoading = false;
  lastLogin: string | null = null;

  // Sidebar collapse state for desktop
  sidebarCollapsed = false;
  toggleSidebarCollapse() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }


showFeedbackDropdown: boolean = false;

toggleFeedbackDropdown() {
  this.showFeedbackDropdown = !this.showFeedbackDropdown;
}



  // @ViewChild(HeaderComponent)
  // headerComponent!: HeaderComponent;

  constructor(
    public router: Router, 
    private authService: AuthService, 
    private toastService: ToastService, 
    private http: HttpClient,
    private faviconService: FaviconService
  ) { }

  ngOnInit() {
    // Set admin favicon for admin pages
    this.faviconService.setAdminFavicon();
    
    // Test token transmission
    this.testTokenTransmission();
    
    // Remove localStorage usage for lastLogin
    // Fetch last login from backend
    const user = this.authService.getCurrentUser();
    if (user && user.role === 'admin') {
      this.http.get<{ lastLogin: string | null }>(`/api/admin/last-login?user_id=${user['id']}`)
        .subscribe({
          next: (res) => {
            this.lastLogin = res.lastLogin ? new Date(res.lastLogin).toLocaleString() : null;
          },
          error: (err) => {
            console.error('❌ Last login fetch error:', err);
            this.lastLogin = null;
          }
        });
    }

    // Check if welcome toast was already shown
    if (!sessionStorage.getItem('welcomeToastShown')) {
      this.toastService.show('Welcome back, Admin!');
      sessionStorage.setItem('welcomeToastShown', 'true');
    }

    // Listen for logout event from other tabs
    window.addEventListener('storage', (event) => {
      if (event.key === 'logout-event') {
        // Just force a reload/redirect, do not call logout again (prevents infinite loop)
        window.location.replace('/login');
      }
    });

    // Block browser navigation (back/forward/reload) if logged in
    if (this.authService.isAuthenticated()) {
      window.onbeforeunload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = 'Are you sure you want to leave this page? Changes might not be saved.';
        return 'Are you sure you want to leave this page? Changes might not be saved.';
      };
    } else {
      window.onbeforeunload = null;
    }
  }

  // Test method to verify token transmission
  testTokenTransmission() {
    console.log('🧪 Testing token transmission...');
    const currentUser = this.authService.getCurrentUser();
    console.log('Current user:', currentUser);
    
    // Test the token endpoint
    this.http.get('/api/test-token').subscribe({
      next: (response) => {
        console.log('✅ Token test successful:', response);
      },
      error: (error) => {
        console.error('❌ Token test failed:', error);
      }
    });
  }

  closeWelcome() {
    this.showWelcomePopup = false;
  }

  // Triggers logout modal in layout
  openLogoutConfirm() {
    this.showLogoutConfirm = true;
  }

  handleLogoutConfirmation(confirmed: boolean) {
    if (confirmed) {
      this.showLogoutLoading = true;
      this.showLogoutConfirm = false;
      setTimeout(() => {
        this.showLogoutLoading = false;
        // Use AuthService.logout for robust cross-tab/session logout
        this.authService.logout();
      }, 1200);
    } else {
      this.showLogoutConfirm = false;
    }
  }

  isActiveRoute(routePath: string): boolean {
    return this.router.url.includes(routePath);
  }

  ngOnDestroy() {
    window.onbeforeunload = null;
  }
} 