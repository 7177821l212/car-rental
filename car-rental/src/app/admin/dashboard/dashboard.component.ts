import { Component, OnInit } from '@angular/core';
import { CarService, CarStats } from '../../services/car.service';
import { UserService } from '../../services/user.service';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../components/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  revenueView = 'monthly';
  searchCar = '';
  showWelcomePopup = true;
  showMenu = false;
  stats = {
    totalCars: 0,
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    rentedCars: 0,
    availableCars: 0,
    maintenanceCars: 0
  };
  carStats: CarStats | null = null;
  recentRentals: any[] = [];

  constructor(
    private carService: CarService,
    private userService: UserService,
    private bookingService: BookingService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Load car statistics from car-management table
    console.log('🔍 Loading car statistics from database...');
    this.carService.getCarStats().subscribe({
      next: (carStats: CarStats) => {
        console.log('✅ Car stats loaded successfully:', carStats);
        this.carStats = carStats;
        this.stats.totalCars = carStats.totalCars;
        this.stats.rentedCars = carStats.rentedCars;
        this.stats.availableCars = carStats.availableCars;
        this.stats.maintenanceCars = carStats.maintenanceCars;
        console.log('📊 Updated dashboard stats:', this.stats);
      },
      error: (error) => {
        console.error('❌ Error loading car stats:', error);
        // Fallback: Get all cars and calculate stats manually
        console.log('🔄 Trying fallback method...');
        this.loadCarStatsFallback();
      }
    });

    this.userService.getUserCount().subscribe(count => {
      this.stats.totalUsers = count;
    });

    this.bookingService.getRecentBookings().subscribe(response => {
      if (response.success) {
        this.recentRentals = response.data;
      }
    });
  }

  onSearchCar(): void {
    // Handle car search
  }

  closeWelcome(): void {
    this.showWelcomePopup = false;
  }

  toggleMenu(): void {
    this.showMenu = !this.showMenu;
  }

  logout(): void {
    this.authService.logout();
  }

  // Fallback method to calculate car stats from all cars
  private loadCarStatsFallback(): void {
    console.log('📊 Loading all cars to calculate stats manually...');
    this.carService.getCars(1, 1000).subscribe({
      next: (response) => {
        const cars = response.cars;
        console.log('🚗 Loaded cars:', cars.length);
        
        const stats = {
          totalCars: cars.length,
          availableCars: cars.filter(car => car.status === 'Available').length,
          rentedCars: cars.filter(car => car.status === 'Rented').length,
          maintenanceCars: cars.filter(car => car.status === 'Maintenance').length,
          averagePrice: cars.length > 0 ? 
            cars.reduce((sum, car) => sum + car.pricePerDay, 0) / cars.length : 0
        };
        
        console.log('📈 Calculated stats from cars:', stats);
        this.carStats = stats;
        this.stats.totalCars = stats.totalCars;
        this.stats.rentedCars = stats.rentedCars;
        this.stats.availableCars = stats.availableCars;
        this.stats.maintenanceCars = stats.maintenanceCars;
      },
      error: (error) => {
        console.error('❌ Fallback method also failed:', error);
        // Set default values
        this.stats.totalCars = 0;
        this.stats.rentedCars = 0;
        this.stats.availableCars = 0;
        this.stats.maintenanceCars = 0;
      }
    });
  }

  // Calculate percentage for pie chart segments
  getCarStatusPercentage(status: string): number {
    if (!this.carStats || this.carStats.totalCars === 0) {
      return 0;
    }

    let count = 0;
    switch (status) {
      case 'available':
        count = this.carStats.availableCars;
        break;
      case 'rented':
        count = this.carStats.rentedCars;
        break;
      case 'maintenance':
        count = this.carStats.maintenanceCars;
        break;
      default:
        return 0;
    }

    return (count / this.carStats.totalCars) * 100;
  }
} 