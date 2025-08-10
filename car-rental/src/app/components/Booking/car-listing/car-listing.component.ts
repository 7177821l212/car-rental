
import { Component, OnInit } from '@angular/core';

import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Car } from '../../../models/car.model';
import { CarService } from '../../../services/car.service';
import { SearchFormService, SearchFormData } from '../../../services/search-form.service';
import { AuthService, User } from '../../auth/auth.service';

interface CarImage {
  id: number;
  image_type: string;
  data: string; // base64 data URL
}

type CarImageState = {
  images: CarImage[];
  currentIndex: number;
};

@Component({
  selector: 'app-car-listing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './car-listing.component.html',
  styleUrls: ['./car-listing.component.css']
})
export class CarListingComponent implements OnInit {
  // Mobile filter drawer state
  public showFiltersMobile = false;
  currentUser: User | null = null;

  constructor(
    private router: Router,
    private carService: CarService,
    private searchFormService: SearchFormService,
    private authService: AuthService
  ) {}
  // For displaying drop city in header
  searchDropCity: string = '';
  storageListener: ((event: StorageEvent) => void) | null = null;
  showLogoutConfirm: boolean = false;
  allCars: Car[] = [];

  filteredCars: Car[] = [];
  displayedCars: Car[] = [];
  
  // Filter states
  searchTerm: string = '';
  selectedSeats: number[] = [];
  selectedTypes: string[] = [];
  selectedFuels: string[] = [];
  selectedBrands: string[] = [];
  selectedAvailability: boolean[] = [];
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortOption: string = 'default';
  
  // Pagination
  currentPage: number = 1;
  carsPerPage: number = 6;
  totalPages: number = 1;
  
  // UI states
  showLogoutModal: boolean = false; // legacy, not used with new header
  // For header-style login/profile logic
  isUserSession: boolean = false;
  userName: string = '';
  userEmail: string = '';
  isAccountDropdownOpen: boolean = false;
  carImages: { [carId: number]: CarImageState } = {};

  onLoginClick() {
    this.router.navigate(['/login']);
  }

  // Search info from home page
  searchLocation: string = '';
  searchStartDate: string = '';
  searchEndDate: string = '';

  // --- Add these properties to the class ---
  editPickupDate = false;
  pickupDateChanged = false;
  originalPickupDate = '';
  editDropDate = false;
  dropDateChanged = false;
  originalDropDate = '';
  minPickupDate = '';
  maxPickupDate = '';
  minDropDate = '';
  maxDropDate = '';
  dateRangeInvalid = false;

  // --- Date validation logic ---
  onPickupDateChange() {
    this.pickupDateChanged = this.searchStartDate !== this.originalPickupDate;
    this.validateDateRange();
    this.updateDropDateMin();
  }
  onDropDateChange() {
    this.dropDateChanged = this.searchEndDate !== this.originalDropDate;
    this.validateDateRange();
  }
  savePickupDate() {
    this.originalPickupDate = this.searchStartDate;
    this.pickupDateChanged = false;
    this.validateDateRange();
    this.updateSearchForm();
  }
  cancelPickupDateEdit() {
    this.searchStartDate = this.originalPickupDate;
    this.pickupDateChanged = false;
    this.validateDateRange();
  }
  saveDropDate() {
    this.originalDropDate = this.searchEndDate;
    this.dropDateChanged = false;
    this.validateDateRange();
    this.updateSearchForm();
  }
  cancelDropDateEdit() {
    this.searchEndDate = this.originalDropDate;
    this.dropDateChanged = false;
    this.validateDateRange();
  }
  validateDateRange() {
    if (!this.searchStartDate || !this.searchEndDate) {
      this.dateRangeInvalid = false;
      return;
    }
    const start = new Date(this.searchStartDate);
    const end = new Date(this.searchEndDate);
    this.dateRangeInvalid = start >= end;
  }
  updateDropDateMin() {
    this.minDropDate = this.searchStartDate || this.minPickupDate;
  }

  // --- Drop city save on blur ---
  saveDropCity() {
    this.updateSearchForm();
  }

  updateSearchForm() {
    const searchForm: SearchFormData = {
      pickup_city: this.searchLocation || '-',
      drop_city: this.searchDropCity || '-',
      pickup_date: this.searchStartDate || '-',
      drop_date: this.searchEndDate || '-'
    };
    this.searchFormService.submitSearchForm(searchForm).subscribe();
  }

  // --- In ngOnInit, set min/max dates and initialize originals ---
  ngOnInit(): void {
    // Fetch latest search info from backend
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    this.minPickupDate = `${yyyy}-${mm}-${dd}`;
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 7);
    const maxyyyy = maxDate.getFullYear();
    const maxmm = String(maxDate.getMonth() + 1).padStart(2, '0');
    const maxdd = String(maxDate.getDate()).padStart(2, '0');
    this.maxPickupDate = `${maxyyyy}-${maxmm}-${maxdd}`;
    this.maxDropDate = this.maxPickupDate;
    this.searchFormService.getLatestSearchForm().subscribe({
      next: (data: SearchFormData) => {
        this.searchDropCity = data.drop_city;
        this.searchStartDate = data.pickup_date;
        this.searchEndDate = data.drop_date;
        this.originalPickupDate = data.pickup_date;
        this.originalDropDate = data.drop_date;
        this.updateDropDateMin();
        this.validateDateRange();
      },
      error: () => {
        this.searchDropCity = this.searchStartDate = this.searchEndDate = '';
        this.originalPickupDate = this.originalDropDate = '';
        this.updateDropDateMin();
        this.validateDateRange();
      }
    });
    // Fetch all cars from backend
    if (this.authService.isAuthenticated() && this.authService.isAdmin()) {
      this.carService.getCars(1, 100).subscribe({
        next: (response) => {
          this.allCars = response.cars;
          this.filterAndRenderCars();
          for (const car of response.cars) {
            this.fetchCarImages(car.id);
          }
        },
        error: (err) => {
          this.allCars = [];
          this.filterAndRenderCars();
        }
      });
    } else {
      this.carService.getAvailableCars(1, 100).subscribe({
        next: (response) => {
          this.allCars = response.cars;
          this.filterAndRenderCars();
          for (const car of response.cars) {
            this.fetchCarImages(car.id);
          }
        },
        error: (err) => {
          this.allCars = [];
          this.filterAndRenderCars();
        }
      });
    }
    this.loadUserName();
    this.currentUser = this.authService.getCurrentUser();
    this.storageListener = (event: StorageEvent) => {
      if (event.key === 'logout-event') {
        this.userName = '';
        this.userEmail = '';
        this.isAccountDropdownOpen = false;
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
    // Only consider user logged in if currentUser exists
    const currentUserStr = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUserStr) {
      this.userName = '';
      this.userEmail = '';
      this.isUserSession = false;
      return;
    }
    // Try to get user profile for display
    let userProfile: any = null;
    const userProfileStr = localStorage.getItem('userProfile');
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
    this.userEmail = userProfile?.email || '';
    this.isUserSession = true;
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
    // Only remove current session, not user data
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('currentUser');
    // Broadcast logout event for other tabs
    localStorage.setItem('logout-event', Date.now().toString());
    // Immediately update UI state
    this.userName = '';
    this.userEmail = '';
    this.isUserSession = false;
    this.isAccountDropdownOpen = false;
    // Optionally, redirect to login or home
    window.location.href = '/login';
  }
  // Removed unused showUserDropdown property and method

  goToProfile(): void {
    // Navigate to profile page (replace with real navigation)
    // this.router.navigate(['/profile']);
    alert('Go to profile page (implement navigation)');
  }

  goToLogin(): void {
    // Navigate to login page (replace with real navigation)
    // this.router.navigate(['/login']);
    alert('Go to login page (implement navigation)');
  }

  onRentNow(car: Car) {
    if (!this.isUserSession) {
      // Save search form for guest
      const searchForm: SearchFormData = {
        pickup_city: this.searchLocation || '-',
        drop_city: this.searchDropCity || '-',
        pickup_date: this.searchStartDate || '-',
        drop_date: this.searchEndDate || '-'
      };
      this.searchFormService.submitSearchForm(searchForm).subscribe({
        next: () => {
          // Store intended redirect after login
          localStorage.setItem('postLoginRedirect', window.location.pathname + window.location.search);
          this.router.navigate(['/login']);
        },
        error: () => {
          // Even if saving fails, proceed to login
          localStorage.setItem('postLoginRedirect', window.location.pathname + window.location.search);
          this.router.navigate(['/login']);
        }
      });
      return;
    }
    this.router.navigate(['/booking', car.id]);
  }

  filterAndRenderCars(): void {
    // Apply filters
    this.filteredCars = this.allCars.filter(car => {
      // Search filter
      const matchesSearch = this.searchTerm === '' || 
                          car.carName.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                          car.carType.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Seat filter
      const matchesSeats = this.selectedSeats.length === 0 || this.selectedSeats.includes(car.seats);
      
      // Type filter
      const matchesType = this.selectedTypes.length === 0 || this.selectedTypes.includes(car.carType);
      
      // Fuel filter
      const matchesFuel = this.selectedFuels.length === 0 || this.selectedFuels.includes(car.fuelType);
      
      // Brand filter
      const matchesBrand = this.selectedBrands.length === 0 || this.selectedBrands.includes(car.carName);
      
      // Availability filter
      const matchesAvailability = this.selectedAvailability.length === 0 || 
                                this.selectedAvailability.includes(car.status === 'Available');
      
      // Price filter
      const matchesPrice = (this.minPrice === null || car.pricePerDay >= this.minPrice) && 
                         (this.maxPrice === null || car.pricePerDay <= this.maxPrice);
      
      return matchesSearch && matchesSeats && matchesType && matchesFuel && 
             matchesBrand && matchesAvailability && matchesPrice;
    });
    
    // Apply sorting
    switch(this.sortOption) {
      case 'price-low':
        this.filteredCars.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-high':
        this.filteredCars.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      default:
        this.filteredCars.sort((a, b) => a.id - b.id);
        break;
    }
    
    // Update pagination
    this.totalPages = Math.ceil(this.filteredCars.length / this.carsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }
    
    // Get cars for current page
    const startIndex = (this.currentPage - 1) * this.carsPerPage;
    const endIndex = startIndex + this.carsPerPage;
    this.displayedCars = this.filteredCars.slice(startIndex, endIndex);
  }

  toggleSeatFilter(seat: number): void {
    const index = this.selectedSeats.indexOf(seat);
    if (index === -1) {
      this.selectedSeats.push(seat);
    } else {
      this.selectedSeats.splice(index, 1);
    }
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  toggleTypeFilter(type: string): void {
    const index = this.selectedTypes.indexOf(type);
    if (index === -1) {
      this.selectedTypes.push(type);
    } else {
      this.selectedTypes.splice(index, 1);
    }
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  toggleFuelFilter(fuel: string): void {
    const index = this.selectedFuels.indexOf(fuel);
    if (index === -1) {
      this.selectedFuels.push(fuel);
    } else {
      this.selectedFuels.splice(index, 1);
    }
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  toggleBrandFilter(brand: string): void {
    const index = this.selectedBrands.indexOf(brand);
    if (index === -1) {
      this.selectedBrands.push(brand);
    } else {
      this.selectedBrands.splice(index, 1);
    }
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  toggleAvailabilityFilter(available: boolean): void {
    const index = this.selectedAvailability.indexOf(available);
    if (index === -1) {
      this.selectedAvailability.push(available);
    } else {
      this.selectedAvailability.splice(index, 1);
    }
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  onPriceFilterChange(): void {
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  onSortChange(): void {
    this.filterAndRenderCars();
  }

  resetAllFilters(): void {
    this.searchTerm = '';
    this.selectedSeats = [];
    this.selectedTypes = [];
    this.selectedFuels = [];
    this.selectedBrands = [];
    this.selectedAvailability = [];
    this.minPrice = null;
    this.maxPrice = null;
    this.sortOption = 'default';
    this.currentPage = 1;
    this.filterAndRenderCars();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.filterAndRenderCars();
    }
  }

  getShowingFrom(): number {
    return (this.currentPage - 1) * this.carsPerPage + 1;
  }

  getShowingTo(): number {
    return Math.min(this.currentPage * this.carsPerPage, this.filteredCars.length);
  }

  toggleLogoutModal(): void {
    this.showLogoutModal = !this.showLogoutModal;
  }

  // (removed duplicate dropdown/logout methods, now handled by new header logic)
  activeSection: string = 'home';
  isMenuOpen = false;
  navigateToSection(section: string) {
    this.isMenuOpen = false;
    const scrollToSmooth = (targetY: number, duration = 800) => {
      const startY = window.scrollY || window.pageYOffset;
      const diff = targetY - startY;
      let start: number | null = null;
      function step(timestamp: number) {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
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

  fetchCarImages(carId: number) {
    if (this.authService.isAuthenticated() && this.authService.isAdmin()) {
      this.carService.getCarImages(carId).subscribe({
        next: (result) => {
          this.carImages[carId] = {
            images: result.images || [],
            currentIndex: 0
          };
        },
        error: () => {
          this.carImages[carId] = { images: [], currentIndex: 0 };
        }
      });
    } else {
      this.carService.getPublicCarImages(carId).subscribe({
        next: (result) => {
          this.carImages[carId] = {
            images: result.images || [],
            currentIndex: 0
          };
        },
        error: () => {
          this.carImages[carId] = { images: [], currentIndex: 0 };
        }
      });
    }
  }

  getCurrentCarImage(car: Car): string {
    const state = this.carImages[car.id];
    if (state && state.images.length > 0) {
      return state.images[state.currentIndex].data;
    }
    // fallback to car.imageUrl or a placeholder
    return car.imageUrl || 'https://via.placeholder.com/400x300?text=No+Image';
  }

  prevImage(car: Car) {
    const state = this.carImages[car.id];
    if (state && state.images.length > 0) {
      state.currentIndex = (state.currentIndex - 1 + state.images.length) % state.images.length;
    }
  }

  nextImage(car: Car) {
    const state = this.carImages[car.id];
    if (state && state.images.length > 0) {
      state.currentIndex = (state.currentIndex + 1) % state.images.length;
    }
  }

  onSearchInfoUpdate() {
    // Save updated search info to localStorage
    // localStorage.setItem('carSearch', JSON.stringify({
    //   location: this.searchLocation,
    //   startDate: this.searchStartDate,
    //   endDate: this.searchEndDate
    // }));
    // Optionally, trigger a filter or reload if needed
    // this.filterAndRenderCars();
  }

  get accountDisplayName(): string {
    if (this.currentUser?.email) {
      return this.currentUser.email;
    } else if (this.userName) {
      return this.userName;
    } else {
      return 'Account';
    }
  }
}

