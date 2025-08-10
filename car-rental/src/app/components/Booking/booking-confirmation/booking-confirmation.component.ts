import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { CarService } from 'src/app/services/car.service';
import { UserService } from '../../../services/user.service';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  templateUrl: './booking-confirmation.component.html',
  styleUrls: ['./booking-confirmation.component.css'],
  imports: [CommonModule, FormsModule]
})
export class BookingConfirmationComponent implements OnInit {
  // User details
  bookingUser: {
    fullName: string;
    email: string;
    mobile: string;
    address: string;
    username: string;
    pincode?: string;
    city?: string;
    state?: string;
  } = {
    fullName: '',
    email: '',
    mobile: '',
    address: '',
    username: '',
    pincode: '',
    city: '',
    state: '',
  };

  // Loading states
  isLoadingUserProfile = false;
  isUpdatingAddress = false;

  savedAddresses: string[] = [];
  private _lastBookingFor: 'self' | 'other' = 'self';
  bookingId: string = 'BK-' + Math.floor(100000 + Math.random() * 900000);
  showConfirmationModal: boolean = false;
  currentStep = 2;

  // Booking flow
  bookingFor: 'self' | 'other' = 'self';
  car: any = null;
  images: string[] = [];
  currentImageIndex = 0;
  showImageModal = false;
  modalImageIndex = 0;
  carCount: number = 0;

  // Search info
  searchLocation: string = '';
  searchDropCity: string = '';
  searchStartDate: string = '';
  searchEndDate: string = '';
  totalPrice: number = 0;

  // Features & Reviews
  features: { icon: string, name: string }[] = [];
  reviews = [
    {
      name: 'Rahul Sharma',
      date: '15 March 2023',
      rating: 4.5,
      comment: 'Excellent vehicle for family trips. Comfortable ride even on rough terrain. Fuel efficiency was better than expected.'
    },
    {
      name: 'Priya Patel',
      date: '2 February 2023',
      rating: 5,
      comment: 'Perfect car for our road trip. Spacious and powerful. The rental process was smooth and the car was in pristine condition.'
    }
  ];

  // Booking summary
  bookingSummary: any[] = [];

  // Identity verification properties
  verificationStatus: 'unverified' | 'verifying' | 'verified' | 'failed' = 'unverified';
  showVerificationInfo = false;
  showDigiLockerModal = false;
  
  // Document verification properties
  aadhaarNumber: string = '';
  drivingLicenseNo: string = '';
  verificationResults: any = null;
  showDocumentForm = false;

  // Privacy policy acceptance
  privacyPolicyAccepted: boolean = false;
  showPrivacyModal: boolean = false;

  // Dropdown states
  showReviews = false;
  showAddressSection = false;

  // Navigation
  showBackConfirm = false;

  private carService = inject(CarService);
  private http = inject(HttpClient);
  private userService = inject(UserService);

  constructor(private router: Router, private route: ActivatedRoute) {
    this.initializeComponent();
    this.fetchCarCount();
  }

  ngOnInit() {
    this.loadUserProfile();
  }

  private initializeComponent(): void {
    const carId = this.route.snapshot.paramMap.get('id');
    console.log('Car ID from route:', carId);
    
    if (carId) {
      this.carService.getPublicCarById(Number(carId)).subscribe({
        next: (car) => {
          console.log('Car loaded from backend:', car);
          this.car = car;
          this.setCarFeatures(car);
          this.calculateBookingSummary();
          
          this.carService.getPublicCarImages(car.id).subscribe({
            next: (res) => {
              console.log('Images loaded:', res);
              this.images = (res.images || [])
                .map(img => {
                  if (img.data && img.data.startsWith('data:')) return img.data;
                  if (img.data) return `data:image/jpeg;base64,${img.data}`;
                  return img.url || '';
                })
                .filter((url): url is string => !!url);
              if (this.images.length === 0 && car.imageUrl) {
                this.images = [car.imageUrl];
              }
            },
            error: (err) => {
              console.error('Error loading images:', err);
              this.images = [car.imageUrl].filter((url): url is string => !!url);
            }
          });
        },
        error: (err) => {
          console.error('Error loading car:', err);
          this.car = null;
          this.images = [];
        }
      });
    } else {
      console.error('No car ID found in route');
    }
    this.loadSearchInfo();
  }

  private fetchCarCount(): void {
    this.carService.getCarCount().subscribe({
      next: (count) => this.carCount = count,
      error: () => this.carCount = 0
    });
  }

  private setCarFeatures(car: any): void {
    this.features = [
      { icon: 'fas fa-users', name: `${car.seats} Seater` },
      { icon: car.transmission === 'Automatic' ? 'fas fa-car' : 'fas fa-cogs', name: `${car.transmission} Transmission` },
      { icon: 'fas fa-gas-pump', name: car.fuelType },
    ];
    if (car.mileage) {
      this.features.push({ icon: 'fas fa-tachometer-alt', name: car.mileage });
    }
  }

  private loadSearchInfo(): void {
    const carSearchStr = localStorage.getItem('carSearch');
    if (carSearchStr) {
      try {
        const carSearch = JSON.parse(carSearchStr);
        this.searchLocation = carSearch.location || 'Coimbatore';
        this.searchDropCity = carSearch.dropCity || '';
        this.searchStartDate = carSearch.startDate || '';
        this.searchEndDate = carSearch.endDate || '';
      } catch {}
    }
  }

  private loadUserProfile(): void {
    this.isLoadingUserProfile = true;
    this.userService.getProfile().subscribe({
      next: (user) => {
        console.log('User profile loaded:', user);
        // Populate booking user details from database
        this.bookingUser = {
          fullName: user.full_name || '',
          email: user.email || '',
          mobile: user.mobile || '',
          address: user.address || '',
          username: user.username || '',
          pincode: user.pincode || '',
          city: user.city || '',
          state: user.state || ''
        };
        console.log('Booking user details populated:', this.bookingUser);
        this.isLoadingUserProfile = false;
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        // Keep default values if user profile loading fails
        this.isLoadingUserProfile = false;
        
        // Handle authentication errors
        if (error.status === 401) {
          console.log('User not authenticated, keeping default values');
          // User is not logged in, keep default empty values
        } else {
          this.showToastMessage('Error loading user profile. Please try again.');
        }
      }
    });
  }

  calculateBookingSummary(): void {
    if (!this.car) return;

    let numDays = 1;
    if (this.searchStartDate && this.searchEndDate) {
      const start = new Date(this.searchStartDate);
      const end = new Date(this.searchEndDate);
      numDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000*60*60*24)) + 1);
    }

    const basePrice = this.car.pricePerDay * numDays;
    const gstAmount = Math.round(basePrice * 0.18);
    this.totalPrice = basePrice + gstAmount;

    // Handle booking for self vs other
    if (this.bookingFor === 'self' && this._lastBookingFor !== 'self') {
      // User switched to booking for self, reload user profile
      this.loadUserProfile();
      this._lastBookingFor = 'self';
    } else if (this.bookingFor === 'other' && this._lastBookingFor !== 'other') {
      // User switched to booking for other, clear user details
      this.bookingUser = {
        fullName: '',
        email: '',
        mobile: '',
        address: '',
        username: '',
        pincode: '',
        city: '',
        state: ''
      };
      this._lastBookingFor = 'other';
    }

    this.bookingSummary = [
      { label: 'Pickup City', value: this.searchLocation },
      { label: 'Drop City', value: this.searchDropCity || this.searchLocation },
      { label: 'Pickup Date', value: this.searchStartDate },
      { label: 'Drop Date', value: this.searchEndDate },
      { label: 'Rental Days', value: numDays },
      { label: 'Daily Rate', value: `₹${this.car.pricePerDay}` },
      { label: 'Base Price', value: `₹${basePrice}` },
      { label: 'GST (18%)', value: `₹${gstAmount}` },
      { label: 'Total Price', value: `₹${this.totalPrice}`, isTotal: true },
    ];
  }

  // Toast message method
  showToastMessage(message: string) {
    // Simple alert for now, can be replaced with a proper toast service
    alert(message);
  }

  // Identity verification methods
  startVerification() {
    this.showDocumentForm = true;
    this.verificationStatus = 'unverified'; // Don't set to verifying until form is submitted
  }

  async verifyDocuments() {
    if (!this.aadhaarNumber || !this.drivingLicenseNo) {
      alert('Please enter both Aadhaar and Driving License numbers');
      return;
    }

    this.verificationStatus = 'verifying';
    
    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      
      const response: any = await this.http.post(`${environment.apiUrl}/users/verify-documents`, {
        aadhaarNumber: this.aadhaarNumber,
        drivingLicenseNo: this.drivingLicenseNo
      }, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      }).toPromise();

      this.verificationResults = response;
      
      if (response && response.results && response.results.overallStatus === 'verified') {
        this.verificationStatus = 'verified';
        this.showDocumentForm = false;
        this.showToastMessage('✅ Documents verified successfully!');
      } else {
        this.verificationStatus = 'failed';
        this.showToastMessage('❌ Document verification failed. Please check your details.');
      }
      
    } catch (error) {
      console.error('Error verifying documents:', error);
      this.verificationStatus = 'failed';
      this.showToastMessage('❌ Error during verification. Please try again.');
    }
  }

  closeDocumentForm() {
    this.showDocumentForm = false;
    this.verificationStatus = 'unverified';
    this.verificationResults = null;
  }

  // Helper method to show validation rules
  showValidationRules() {
    const rules = `
🔍 **Fake eKYC Validation Rules:**

**Aadhaar Number:**
✅ Valid if ends with 2 or 4
✅ Valid if last digit is even
❌ Invalid if starts with 1
❌ Invalid if contains 0000

**Driving License:**
✅ Valid if starts with TN + 11 digits
✅ Valid if contains 2023
✅ Valid if ends with odd number
✅ Valid if starts with DL
❌ Invalid if contains 2021 or 2022

**Test Examples:**
Aadhaar: 123456789012 (invalid), 123456789022 (valid)
DL: TN12345678901 (valid), DL2023123456 (valid)
    `;
    alert(rules);
  }

  // Image gallery methods
  changeImage(index: number): void {
    this.currentImageIndex = index;
  }

  openImageModal(index: number): void {
    this.modalImageIndex = index;
    this.showImageModal = true;
  }

  closeImageModal(): void {
    this.showImageModal = false;
  }

  navigateImage(direction: number): void {
    this.modalImageIndex += direction;
    if (this.modalImageIndex >= this.images.length) {
      this.modalImageIndex = 0;
    } else if (this.modalImageIndex < 0) {
      this.modalImageIndex = this.images.length - 1;
    }
    this.currentImageIndex = this.modalImageIndex;
  }

  goToPaymentPage(): void {
    console.log('🔍 goToPaymentPage called');
    console.log('Car:', this.car);
    console.log('Car ID:', this.car?.id);
    if (this.car && this.car.id) {
      console.log('✅ Navigating to payment page with car ID:', this.car.id);
      this.router.navigate([`/booking/${this.car.id}/payment`]);
    } else {
      console.log('❌ Cannot navigate: car or car.id is missing');
    }
  }

  goToMyBookings(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/user/my-bookings']);
  }

  goToHome(): void {
    this.showConfirmationModal = false;
    this.router.navigate(['/']);
  }

  // Navigation
  goBack(): void {
    this.showBackConfirm = true;
  }

  confirmBackToSearch(): void {
    this.router.navigate(['/car-listing']);
  }

  cancelBackToSearch(): void {
    this.showBackConfirm = false;
  }

  // Called when user confirms leaving the page in the back confirmation modal
  confirmGoBack(): void {
    this.showBackConfirm = false;
    this.router.navigate(['/car-listing']);
  }

  // Update booking address and summary
  updateBookingAddress(): void {
    this.isUpdatingAddress = true;
    
    // Save the updated address to user profile
    const addressData = {
      address: this.bookingUser.address,
      city: this.bookingUser.city,
      state: this.bookingUser.state,
      pincode: this.bookingUser.pincode
    };

    this.userService.updateProfile(addressData).subscribe({
      next: (response) => {
        console.log('Address updated successfully:', response);
        this.showToastMessage('Address updated successfully!');
        this.calculateBookingSummary();
        this.isUpdatingAddress = false;
      },
      error: (error) => {
        console.error('Error updating address:', error);
        this.showToastMessage('Error updating address. Please try again.');
        this.isUpdatingAddress = false;
      }
    });
  }

  // Privacy policy methods
  openPrivacyModal(): void {
    this.showPrivacyModal = true;
  }

  closePrivacyModal(): void {
    this.showPrivacyModal = false;
  }

  acceptPrivacyPolicy(): void {
    this.privacyPolicyAccepted = true;
    this.closePrivacyModal();
    this.showToastMessage('Privacy policy accepted!');
  }

  onPrivacyCheckboxChange(): void {
    if (!this.privacyPolicyAccepted) {
      this.openPrivacyModal();
    }
  }
}