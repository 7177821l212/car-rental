import { Component, OnInit, OnDestroy } from '@angular/core';
import { ConfirmEditComponent } from '../shared/confirm-edit/confirm-edit.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CarService, Car, CarResponse, CarStats } from '../../services/car.service';
import { CarStatusService } from '../../services/car-status.service';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-car-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmEditComponent],

  templateUrl: './car-management.component.html',
  styleUrls: ['./car-management.component.css']
})

export class CarManagementComponent implements OnInit, OnDestroy {
  // For confirm dialog compatibility in template
  // saveEditCar() method already defined above; removed duplicate.
  // API loading state
  isLoading: boolean = false;
  showCarNumberInfo: boolean = false;
  showAddCancelConfirm = false;
  showEditSaveConfirm: boolean = false;

  // Modal page state for view and edit modals
  viewModalPage: number = 1;
  editModalPage: number = 1;

  // Car status update properties
  carsNeedingUpdate: any[] = [];
  updatingStatus: boolean = false;

  resetViewModalPage() {
    this.viewModalPage = 1;
  }

  resetEditModalPage() {
    this.editModalPage = 1;
  }

  // Open the save confirmation dialog for edit modal
  openEditSaveConfirm() {
    this.showEditSaveConfirm = true;
  }

  // Handle the user's response to the save confirmation dialog
  handleEditSaveConfirm(confirmed: boolean) {
    this.showEditSaveConfirm = false;
    if (confirmed) {
      this.updateCar();
    }
  }

  // Toast notification state
  toastMessage: string = '';
  showToast: boolean = false;
  toastTimeout: any;

  showEditCancelConfirm: boolean = false;

  cars: Car[] = [];
  currentPage = 1;
  carsPerPage = 5;
  filteredCars: Car[] = [];

  showAddModal = false;
  showViewModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showBulkUploadModal = false;

  currentCar: Car | null = null;

  // Form models
  newCar: Omit<Car, 'id' | 'totalTrips'> = {
    carName: '',
    carNumber: '',
    carType: 'Sedan',
    pricePerDay: 0,
    status: 'Available',
    imageUrl: '',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    color: '',
    mileage: '',
    year: new Date().getFullYear(),
    insuranceExpiry: '',
    lastMaintenance: ''
  };
  
  // Search and filter models
  searchTerm = '';
  selectedType = '';
  selectedStatus = '';
  
  // Image upload
  currentImageFile: File | null = null;
  currentEditImageFile: File | null = null;

  // Multiple image upload
  newCarImages: File[] = [];
  viewCarImages: { id: number, image_type: string, data: string }[] = [];

  // Track if there are unsaved changes in the edit modal
  private hasEditUnsavedChanges = false;

  constructor(
    private carService: CarService,
    private carStatusService: CarStatusService,
    private toastService: ToastService
  ) {
    // Remove local filterCars call, will be handled after API fetch
  }

  ngOnInit() {
    // Remove beforeunload confirmation logic
    this.fetchCars();
    this.checkCarsNeedingUpdate();
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }

  // Handler for beforeunload event
  private beforeUnloadHandler = (e: BeforeUnloadEvent) => {
    if (this.showEditModal && this.hasEditUnsavedChanges) {
      const confirmationMessage = 'You have unsaved changes. Are you sure you want to leave?';
      (e || window.event).returnValue = confirmationMessage;
      return confirmationMessage;
    }
    return undefined;
  };

  // Call this method whenever an edit field changes in the edit modal
  onEditFieldChange() {
    if (this.showEditModal) {
      this.hasEditUnsavedChanges = true;
    }
  }

  // Fetch all cars from API
  fetchCars() {
    this.isLoading = true;
    this.carService.getCars(this.currentPage, this.carsPerPage, this.searchTerm, this.selectedType, this.selectedStatus).subscribe({
      next: (response: CarResponse) => {
        this.cars = response.cars;
        
        // Update car statuses from localStorage
        this.updateCarStatusesFromLocalStorage();
        
        this.filteredCars = [...this.cars];
        // Fetch thumbnails for each car
        this.cars.forEach(car => {
          this.carService.getCarImages(car.id).subscribe({
            next: (res) => {
              (car as any).thumbnail = res.images.length > 0 ? res.images[0].data : 'assets/no-image.png';
            },
            error: () => {
              (car as any).thumbnail = 'assets/no-image.png';
            }
          });
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.showToastMessage(error.message || 'Error fetching cars');
      }
    });
  }

  private updateCarStatusesFromLocalStorage(): void {
    // This function is now deprecated since car statuses are updated in database
    console.log('📋 Car statuses would be updated from database');
    console.log('📋 Note: Car statuses are now managed in the database, not localStorage');
    
    // Note: Car statuses are now updated directly in the database
    // via the backend payment callback in saveBookingToDatabase function
    // No need to sync from localStorage anymore
  }

  // View car details (fetch images)
  viewCar(car: Car) {
    this.currentCar = { ...car };
    this.viewCarImages = [];
    this.carService.getCarImages(car.id).subscribe({
      next: (res) => {
        this.viewCarImages = res.images;
      },
      error: () => {
        this.viewCarImages = [];
      }
    });
    this.showViewModal = true;
  }

  // Add new car with images
  addCar() {
    if (!this.carService.validateCarNumber(this.newCar.carNumber)) {
      this.showToastMessage('Invalid car number format. Example: MH01AB1234');
      return;
    }
    const carToAdd = {
      ...this.newCar,
      // Always set imageUrl to empty string if images are being uploaded
      imageUrl: this.newCarImages.length > 0 ? '' : (this.newCar.imageUrl || 'https://via.placeholder.com/150'),
      lastMaintenance: new Date().toISOString().split('T')[0]
    };
    this.carService.createCar(carToAdd).subscribe({
      next: (car) => {
        if (car && car.id && this.newCarImages.length > 0) {
          this.carService.uploadCarImages(car.id, this.newCarImages).subscribe({
            next: () => {
              this.fetchCars();
              this.resetAddForm();
              this.showAddModal = false;
              this.showToastMessage('Car and images added successfully!');
            },
            error: (error) => {
              this.showToastMessage(error.message || 'Error uploading images');
            }
          });
        } else {
          this.fetchCars();
          this.resetAddForm();
          this.showAddModal = false;
          this.showToastMessage('Car added successfully!');
        }
      },
      error: (error) => {
        this.showToastMessage(error.message || 'Error adding car');
      }
    });
  }

  // Edit car (no API call needed)
  editCar(car: Car) {
    this.currentCar = { ...car };
    this.showEditModal = true;
  }

  // Update car
  updateCar() {
    if (!this.currentCar) return;
    this.carService.updateCar(this.currentCar.id, this.currentCar).subscribe({
      next: () => {
        this.fetchCars();
        this.closeEditModal();
        this.showToastMessage('Car updated successfully!');
      },
      error: (error) => {
        this.showToastMessage(error.message || 'Error updating car');
      }
    });
  }

  // Delete car
  deleteCar() {
    if (!this.currentCar) return;
    this.carService.deleteCar(this.currentCar.id).subscribe({
      next: () => {
        this.fetchCars();
        this.showDeleteModal = false;
        this.showToastMessage('Car deleted successfully!');
      },
      error: (error) => {
        this.showToastMessage(error.message || 'Error deleting car');
      }
    });
  }

  // Handle image upload for add car
  onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.currentImageFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.newCar.imageUrl = e.target?.result as string;
      };
      reader.readAsDataURL(this.currentImageFile);
    }
  }

  // Handle multiple image upload for add car
  onImagesUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.newCarImages = Array.from(input.files);
      // Optionally, show preview of first image
      if (this.newCarImages.length > 0) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.newCar.imageUrl = e.target?.result as string;
        };
        reader.readAsDataURL(this.newCarImages[0]);
      }
    }
  }

  // Handle image upload for edit car
  onEditImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.currentEditImageFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (this.currentCar) {
          this.currentCar.imageUrl = e.target?.result as string;
        }
      };
      reader.readAsDataURL(this.currentEditImageFile);
    }
  }

  // Reset add form
  resetAddForm() {
    this.newCar = {
      carName: '',
      carNumber: '',
      carType: 'Sedan',
      pricePerDay: 0,
      status: 'Available',
      imageUrl: '',
      seats: 5,
      transmission: 'Automatic',
      fuelType: 'Petrol',
      color: '',
      mileage: '',
      year: new Date().getFullYear(),
      insuranceExpiry: '',
      lastMaintenance: ''
    };
    this.newCarImages = [];
  }

  // Toast notification logic
  showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  // Confirm cancel logic for edit modal
  openEditCancelConfirm() {
    this.showEditCancelConfirm = true;
  }
  handleEditCancelConfirm(confirmed: boolean) {
    if (confirmed) {
      this.closeEditModal();
    }
    this.showEditCancelConfirm = false;
  }

  // Close edit modal and reset unsaved changes state
  closeEditModal() {
    this.showEditModal = false;
    this.hasEditUnsavedChanges = false;
    this.currentCar = null;
    this.currentEditImageFile = null;
  }

  // Filter cars based on search and filters
  filterCars() {
    this.filteredCars = this.cars.filter(car => {
      const matchesSearch = car.carName.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                          car.carNumber.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                          car.carType.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesType = !this.selectedType || car.carType === this.selectedType;
      const matchesStatus = !this.selectedStatus || car.status === this.selectedStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
    this.currentPage = 1; // Reset to first page when filters change
  }

  // Pagination methods
  get paginatedCars(): Car[] {
    const startIndex = (this.currentPage - 1) * this.carsPerPage;
    return this.filteredCars.slice(startIndex, startIndex + this.carsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCars.length / this.carsPerPage);
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  // Utility for template: get visible count for pagination
  getVisibleCount(): number {
    return Math.min(this.currentPage * this.carsPerPage, this.filteredCars.length);
  }

    // Download sample template for bulk upload
  downloadBulkTemplate() {
    // All fields for the car
    const sample = [
      {
        name: 'Toyota Camry',
        number: 'MH01AB1234',
        type: 'Sedan',
        seats: 5,
        transmission: 'Automatic',
        fuelType: 'Petrol',
        color: 'White',
        mileage: '18 km/l',
        price: 2500,
        trips: 12,
        status: 'Available',
        lastMaintenance: '2023-05-15',
        year: 2021,
        insuranceExpiry: '2025-02-10',
        imageUrl: 'https://via.placeholder.com/150'
      },
      {
        name: 'Hyundai Creta',
        number: 'MH02CD5678',
        type: 'SUV',
        seats: 5,
        transmission: 'Manual',
        fuelType: 'Diesel',
        color: 'Black',
        mileage: '15 km/l',
        price: 3000,
        trips: 8,
        status: 'Rented',
        lastMaintenance: '2023-06-01',
        year: 2020,
        insuranceExpiry: '2025-02-10',
        imageUrl: 'https://via.placeholder.com/150'
      }
    ];
    const csv = [
      Object.keys(sample[0]).join(','),
      ...sample.map(row => Object.values(row).map(v => '"'+String(v).replace(/"/g,'""')+'"').join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'car-bulk-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  // Handle bulk upload file input
  onBulkFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      this.processBulkCSV(text);
    };
    reader.readAsText(file);
  }

  // Parse and add cars from CSV, skip duplicates
  async processBulkCSV(csv: string) {
    const lines = csv.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) {
      this.showToastMessage('CSV file is empty or invalid.');
      return;
    }
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    let added = 0, skipped = 0;
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCsvLine(lines[i]);
      if (values.length !== headers.length) continue;
      const car: any = {};
      headers.forEach((h, idx) => car[h] = values[idx]);
      // Map CSV fields to Car interface fields
      const carToAdd: Omit<Car, 'id' | 'totalTrips'> = {
        carName: car.name || car.carName || '',
        carNumber: car.number || car.carNumber || '',
        carType: car.type || car.carType || 'Sedan',
        pricePerDay: Number(car.price || car.pricePerDay || 0),
        status: car.status || 'Available',
        imageUrl: car.imageUrl || car.image || 'https://via.placeholder.com/150',
        lastMaintenance: car.lastMaintenance || '',
        seats: car.seats ? Number(car.seats) : 5,
        transmission: car.transmission || 'Automatic',
        fuelType: car.fuelType || 'Petrol',
        color: car.color || '',
        mileage: car.mileage || '',
        year: car.year ? Number(car.year) : new Date().getFullYear(),
        insuranceExpiry: car.insuranceExpiry || ''
      };
      // Check for duplicate by car number (in API, not just local)
      if (this.cars.some(c => c.carNumber === carToAdd.carNumber)) {
        skipped++;
        continue;
      }
      // Validate car number format
      if (!this.carService.validateCarNumber(carToAdd.carNumber)) {
        skipped++;
        continue;
      }
      try {
        await new Promise((resolve, reject) => {
          this.carService.createCar(carToAdd).subscribe({
            next: () => resolve(true),
            error: () => reject()
          });
        });
        added++;
      } catch {
        skipped++;
      }
    }
    await new Promise(res => setTimeout(res, 1000)); // Wait for API propagation
    this.fetchCars();
    this.showBulkUploadModal = false;
    if (added > 0) this.showToastMessage(`${added} car(s) added successfully!`);
    if (skipped > 0) this.showToastMessage(`${skipped} car(s) failed or were duplicates.`);
  }

  // Robust CSV line parser for quoted fields
  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }

  // Get status class for styling
  getStatusClass(status: string): string {
    switch(status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Rented': return 'bg-blue-100 text-blue-800';
      case 'Maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  // For confirm dialog compatibility in template
  saveEditCar() {
    this.handleEditSaveConfirm(true);
  }

  getFilePreview(file: File): string | ArrayBuffer | null {
    // Use a cache to avoid re-reading the same file
    if (!(file as any)._previewUrl) {
      const reader = new FileReader();
      reader.onload = (e) => {
        (file as any)._previewUrl = e.target?.result;
        // Trigger change detection if needed
      };
      reader.readAsDataURL(file);
      return '';
    }
    return (file as any)._previewUrl;
  }

  checkCarsNeedingUpdate() {
    this.carStatusService.getCarsNeedingUpdate().subscribe({
      next: (response) => {
        if (response.success) {
          this.carsNeedingUpdate = response.data;
          if (this.carsNeedingUpdate.length > 0) {
            this.toastService.show(`${this.carsNeedingUpdate.length} cars need status updates`);
          }
        }
      },
      error: (error) => {
        console.error('Error checking cars needing update:', error);
      }
    });
  }

  loadCars() {
    this.fetchCars();
  }

  updateAllCarStatuses() {
    this.updatingStatus = true;
    this.carStatusService.updateAllCarStatuses().subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show('All car statuses updated successfully');
          this.loadCars(); // Reload cars to show updated statuses
          this.checkCarsNeedingUpdate(); // Recheck for cars needing updates
        } else {
          this.toastService.show('Failed to update car statuses');
        }
      },
      error: (error) => {
        console.error('Error updating car statuses:', error);
        this.toastService.show('Error updating car statuses');
      },
      complete: () => {
        this.updatingStatus = false;
      }
    });
  }

  updateCarStatus(carId: number) {
    this.carStatusService.updateCarStatus(carId).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.show('Car status updated successfully');
          this.loadCars(); // Reload cars to show updated status
          this.checkCarsNeedingUpdate(); // Recheck for cars needing updates
        } else {
          this.toastService.show('Failed to update car status');
        }
      },
      error: (error) => {
        console.error('Error updating car status:', error);
        this.toastService.show('Error updating car status');
      }
    });
  }
}