import { Component, OnInit, OnDestroy, inject, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../components/auth/auth.service';
import Chart from 'chart.js/auto';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CarService } from '../../../../services/car.service';
import { UserService } from '../../../../services/user.service';
import { BookingService } from '../../../../services/booking.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  // Chart type selection
  public revenueView: 'monthly' | 'weekly' = 'monthly';

  // Data for both views
  private monthlyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  private monthlyData = [12000, 19000, 15000, 18000, 21000, 23000];
  private weeklyLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  private weeklyData = [3500, 4200, 3900, 4800];
  private incomeChart: Chart | null = null;
  private sanitizer: DomSanitizer;
  constructor(sanitizer: DomSanitizer, private carService: CarService, private userService: UserService, private bookingService: BookingService) {
    this.sanitizer = sanitizer;
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.google.com/maps?q=India&output=embed');
  }

  onRevenueViewChange(view: 'monthly' | 'weekly') {
    this.revenueView = view;
    this.updateIncomeChart();
  }
  // Vehicle Online System properties
  public searchCar: string = '';
  public mapUrl: SafeResourceUrl | null = null;

  public onSearchCar(): void {
    if (!this.searchCar || !this.searchCar.trim()) {
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.google.com/maps?q=India&output=embed');
      return;
    }
    const query = encodeURIComponent(this.searchCar.trim() + ' location');
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.google.com/maps?q=${query}&output=embed`);
  }
  private authService = inject(AuthService);
  private router = inject(Router);

  showWelcomePopup = true;
  showMenu = false;
  private welcomeTimeout: any;

  stats = [
    { title: 'Total Cars', value: '...', change: '', trend: '', icon: 'car' },
    { title: 'Customers', value: '...', change: '', trend: '', icon: 'users' },
    { title: 'Rented Cars', value: '76', change: '-2%', trend: 'down', icon: 'rental' }
  ];

  recentRentals: any[] = [];

  viewAllBookings() {
    this.router.navigate(['/admin/manage-booking']);
  }

  loadRecentRentals() {
    console.log('🔄 Loading recent rentals...');
    this.bookingService.getRecentBookings().subscribe({
      next: (response) => {
        console.log('✅ Loaded recent rentals:', response);
        if (response.success && response.data) {
          this.recentRentals = response.data;
        } else {
          console.warn('⚠️ No recent rentals data received');
          this.recentRentals = [];
        }
      },
      error: (error) => {
        console.error('❌ Error loading recent rentals:', error);
        this.recentRentals = [];
      }
    });
  }

  ngOnInit(): void {
    // Auto-close welcome popup after 10 seconds
    this.welcomeTimeout = setTimeout(() => {
      this.showWelcomePopup = false;
    }, 10000);

    // Listen for popstate (back/forward navigation) and show confirmation before logging out
    window.addEventListener('popstate', this.handlePopStateConfirmation, false);
    // Removed onbeforeunload logic to avoid logout on reload

    // Load recent rentals for dashboard
    this.loadRecentRentals();

    // Show dashboard tour only on first login
    // if (!localStorage.getItem('dashboardTourShown')) {
    //   setTimeout(() => this.startDashboardTour(), 500);
    // }

    // Fetch live car and user counts
    this.carService.getCarCount().subscribe(count => {
      this.stats[0].value = count.toString();
    });
    this.userService.getUserCount().subscribe(count => {
      this.stats[1].value = count.toString();
    });
  }

  ngAfterViewInit() {
    // Initialize chart
    this.initIncomeChart();

    // Park Status Pie Chart
    const parkStatusCtx = document.getElementById('parkStatusChart') as HTMLCanvasElement;
    if (parkStatusCtx) {
      new Chart(parkStatusCtx, {
        type: 'pie',
        data: {
          labels: ['Rented', 'Available', 'Maintenance'],
          datasets: [{
            data: [12, 8, 3], // Replace with your dynamic values if needed
            backgroundColor: ['#6366f1', '#22c55e', '#f59e42'],
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.welcomeTimeout) {
      clearTimeout(this.welcomeTimeout);
    }
    // window.onbeforeunload = null; // No longer needed
    window.removeEventListener('popstate', this.handlePopStateConfirmation, false);
  }

  // Handler for popstate (browser back/forward) to show confirmation and log out if confirmed
  private handlePopStateConfirmation = (event: PopStateEvent) => {
    const confirmationMessage = 'Are you sure you want to logout and leave the dashboard?';
    const confirmed = window.confirm(confirmationMessage);
    if (confirmed) {
      this.authService.logout();
    } else {
      // Prevent navigation by pushing the current state back
      history.pushState(null, '', window.location.href);
    }
  }

  initIncomeChart(): void {
    const ctx = document.getElementById('incomeChart') as HTMLCanvasElement;
    this.incomeChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.revenueView === 'monthly' ? this.monthlyLabels : this.weeklyLabels,
        datasets: [{
          label: this.revenueView === 'monthly' ? 'Monthly Income' : 'Weekly Income',
          data: this.revenueView === 'monthly' ? this.monthlyData : this.weeklyData,
          borderColor: '#111827',
          backgroundColor: 'rgba(17, 24, 39, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  updateIncomeChart(): void {
    if (this.incomeChart) {
      this.incomeChart.data.labels = this.revenueView === 'monthly' ? this.monthlyLabels : this.weeklyLabels;
      this.incomeChart.data.datasets[0].label = this.revenueView === 'monthly' ? 'Monthly Income' : 'Weekly Income';
      this.incomeChart.data.datasets[0].data = this.revenueView === 'monthly' ? this.monthlyData : this.weeklyData;
      this.incomeChart.update();
    }
  }

  closeWelcome(): void {
    this.showWelcomePopup = false;
    clearTimeout(this.welcomeTimeout);
  }

  logout(): void {
    this.authService.logout();
  }

  refreshRevenueData() {
    // Logic to refresh revenue data
    this.updateIncomeChart();
  }

  refreshVehicleData() {
    // Logic to refresh vehicle data
    this.onSearchCar();
  }

  refreshCarParkStatus() {
    // Logic to refresh car park status
    const parkStatusChart = document.getElementById('parkStatusChart');
    if (parkStatusChart) {
      // Example: Clear and redraw the chart
      parkStatusChart.innerHTML = '';
      // Add logic to redraw the chart
    }
  }

  // startDashboardTour() {
  //   const steps: IStepOption[] = [
  //     {
  //       id: 'dashboard-overview',
  //       content: 'Welcome to your Dashboard! Here you can see key metrics and recent activity.',
  //       title: 'Dashboard Overview',
  //       placement: 'bottom',
  //       enableBackdrop: true
  //     },
  //     {
  //       id: 'stats-cards',
  //       content: 'These cards show your business stats at a glance.',
  //       title: 'Stats Cards',
  //       placement: 'bottom',
  //       enableBackdrop: true
  //     },
  //     {
  //       anchorId: 'income-chart',
  //       content: 'Track your revenue trends here.',
  //       title: 'Revenue Chart',
  //       placement: 'bottom',
  //       enableBackdrop: true
  //     }
  //   ];
  //   // Set steps and start the tour
  //   this.tourService.steps = steps;
  //   this.tourService.start();
  //   this.tourService.events$.subscribe(event => {
  //     if (event.name === 'end' || event.name === 'skip') {
  //       localStorage.setItem('dashboardTourShown', 'true');
  //     }
  //   });
  // }
}