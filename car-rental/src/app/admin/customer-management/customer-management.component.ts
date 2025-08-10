import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-customer-management',
  templateUrl: './customer-management.component.html',
  styleUrls: ['./customer-management.component.css'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule
  ]
})
export class CustomerManagementComponent implements OnInit {
  // Pagination method for template
  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }
  
  // Toast notification state
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: 'success' | 'error' | 'warning' = 'success';

  showToastMessage(message: string, type: 'success' | 'error' | 'warning' = 'success') {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
  
  // Dialog states
  showEditConfirm = false;
  showCancelConfirm = false;
  showBlockConfirm = false;
  
  // Customer states
  pendingEditCustomer: User | null = null;
  pendingBlockCustomer: User | null = null;
  originalCustomerData: User | null = null;

  // Filter and pagination
  customers: User[] = [];
  isLoading = false;
  isBlocking = false;

  filteredCustomers: User[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  sortBy: string = 'default';
  currentPage: number = 1;
  customersPerPage: number = 5;
  currentViewCustomer: User | null = null;
  currentEditCustomer: User | null = null;
  showDetailsPage: boolean = false;

  // Add state for edit modal page navigation
  editModalPage: number = 1;

  constructor(private userService: UserService, private http: HttpClient) {}

  ngOnInit() {
    this.fetchCustomers();
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }

  fetchCustomers() {
    this.isLoading = true;
    this.userService.getCustomers().subscribe({
      next: (data: User[]) => {
        this.customers = data;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching customers:', error);
        this.showToastMessage('Failed to load customers', 'error');
        this.isLoading = false;
      }
    });
  }

  // Document download functionality
  downloadDocument(userId: number, documentType: 'aadhaar' | 'dl') {
    if (!userId) {
      console.error('❌ Invalid user ID for document download');
      this.showToastMessage('Error: Invalid user ID', 'error');
      return;
    }
    
    const endpoint = documentType === 'aadhaar' 
      ? `${environment.apiUrl}/users/${userId}/aadhaar` 
      : `${environment.apiUrl}/users/${userId}/driving-license`;
    
    this.http.get(endpoint, { responseType: 'blob' }).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${documentType}_${userId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.showToastMessage(`${documentType.toUpperCase()} document downloaded successfully`);
      },
      error: (error: any) => {
        console.error(`❌ Error downloading ${documentType} document:`, error);
        this.showToastMessage(`Failed to download ${documentType.toUpperCase()} document`, 'error');
      }
    });
  }

  // Block/Unblock customer functionality
  openBlockConfirm(customer: User): void {
    this.pendingBlockCustomer = customer;
    this.showBlockConfirm = true;
  }

  handleBlockConfirm(): void {
    if (this.pendingBlockCustomer) {
      this.toggleBlockStatus(this.pendingBlockCustomer);
      this.showBlockConfirm = false;
      this.pendingBlockCustomer = null;
    }
  }

  toggleBlockStatus(customer: User): void {
    if (!customer || !customer.id) {
      this.showToastMessage('Invalid customer data', 'error');
      return;
    }

    this.isBlocking = true;
    const newStatus = customer.status === 'active' ? 'suspended' : 'active';
    const action = newStatus === 'suspended' ? 'block' : 'unblock';

    // Call API to update user status
    this.http.patch(`${environment.apiUrl}/users/${customer.id}/status`, {
      status: newStatus
    }).subscribe({
      next: (response: any) => {
        // Update local customer data
        customer.status = newStatus;
        this.applyFilters();
        this.isBlocking = false;
        
        const message = newStatus === 'suspended' 
          ? `Customer ${customer.full_name} has been blocked successfully.` 
          : `Customer ${customer.full_name} has been unblocked successfully.`;
        
        this.showToastMessage(message, 'success');
      },
      error: (error: any) => {
        console.error(`Error ${action}ing customer:`, error);
        this.isBlocking = false;
        this.showToastMessage(`Failed to ${action} customer. Please try again.`, 'error');
      }
    });
  }

  // Edit functionality
  openEditConfirm(): void {
    this.showEditConfirm = true;
  }

  handleEditConfirm(): void {
    this.saveCustomer();
    this.showEditConfirm = false;
  }

  openCancelConfirm(): void {
    this.showCancelConfirm = true;
  }

  handleCancelConfirm(confirmed: boolean): void {
    if (confirmed) {
      this.closeModal();
    }
    this.showCancelConfirm = false;
  }

  saveCustomer(): void {
    if (!this.currentEditCustomer) return;
    
    // For now, just update locally since updateCustomer method doesn't exist
    const index = this.customers.findIndex(c => c.id === this.currentEditCustomer!.id);
    if (index !== -1) {
      this.customers[index] = { ...this.currentEditCustomer };
      this.applyFilters();
    }
    this.showToastMessage('Customer updated successfully');
    this.closeModal();
  }

  editCustomer(customer: User): void {
    this.currentEditCustomer = { ...customer };
    this.originalCustomerData = { ...customer };
  }

  viewCustomer(customer: User): void {
    this.currentViewCustomer = customer;
  }

  closeModal(): void {
    this.currentViewCustomer = null;
    this.currentEditCustomer = null;
    this.originalCustomerData = null;
    this.editModalPage = 1;
  }

  applyFilters(): void {
    let filtered = [...this.customers];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(customer =>
        customer.full_name?.toLowerCase().includes(searchLower) ||
        customer.email?.toLowerCase().includes(searchLower) ||
        customer.mobile?.includes(searchLower)
      );
    }

    // Apply status filter
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(customer => customer.status === this.statusFilter);
    }

    // Apply sorting
    filtered = this.sortCustomers(filtered);

    this.filteredCustomers = filtered;
    this.currentPage = 1; // Reset to first page when filters change
  }

  sortCustomers(customers: User[]): User[] {
    switch (this.sortBy) {
      case 'name':
        return customers.sort((a, b) => (a.full_name || '').localeCompare(b.full_name || ''));
      case 'email':
        return customers.sort((a, b) => (a.email || '').localeCompare(b.email || ''));
      case 'status':
        return customers.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
      case 'date':
        return customers.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
      default:
        return customers;
    }
  }

  get paginatedCustomers(): User[] {
    const startIndex = (this.currentPage - 1) * this.customersPerPage;
    const endIndex = startIndex + this.customersPerPage;
    return this.filteredCustomers.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCustomers.length / this.customersPerPage);
  }

  get pageStart(): number {
    return (this.currentPage - 1) * this.customersPerPage + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.customersPerPage, this.filteredCustomers.length);
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  hasChanges(): boolean {
    if (!this.currentEditCustomer || !this.originalCustomerData) return false;
    
    return JSON.stringify(this.currentEditCustomer) !== JSON.stringify(this.originalCustomerData);
  }

  navigateToNextPage(): void {
    this.editModalPage++;
  }

  closeDetailsPage(): void {
    this.showDetailsPage = false;
  }

  navigateToViewCustomerModal(): void {
    this.showDetailsPage = true;
  }

  nextEditModalPage(): void {
    this.editModalPage++;
  }

  prevEditModalPage(): void {
    this.editModalPage--;
  }
}