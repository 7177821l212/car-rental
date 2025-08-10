
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentManagementService, PaymentRecord } from '../../services/payment-management.service';

@Component({
  selector: 'app-payment-management',
  templateUrl: './payment-management.component.html',
  styleUrls: ['./payment-management.component.css'],
  imports: [CommonModule, FormsModule],
  standalone: true
})
export class PaymentManagementComponent implements OnInit {
  payments: PaymentRecord[] = [];
  filteredPayments: PaymentRecord[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  selectedStatus = '';
  selectedPaymentMethod = '';

  // Pagination
  currentPage = 1;
  itemsPerPage = 5; // Changed from 10 to 5
  totalItems = 0;

  // Modal states
  showViewModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showRefundModal = false;
  selectedPayment: PaymentRecord | null = null;

  // Refund form
  refundAmount = 0;
  refundReason = '';

  constructor(private paymentService: PaymentManagementService) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.loading = true;
    this.error = '';

    this.paymentService.getAllPayments().subscribe({
      next: (response) => {
        if (response.success) {
          this.payments = response.data;
          this.filteredPayments = [...this.payments];
          this.totalItems = response.total;
          this.applyFilters();
          console.log('Payments loaded:', this.payments.length);
          console.log('Filtered payments:', this.filteredPayments.length);
          console.log('Total pages:', this.totalPages);
        } else {
          this.error = 'Failed to load payments';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.error = 'Failed to load payments. Please try again.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredPayments = this.payments.filter(payment => {
      const matchesSearch = !this.searchTerm || 
        payment.order_id.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        payment.transaction_id?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        payment.booking?.user?.full_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        payment.booking?.car?.carName?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus = !this.selectedStatus || payment.payment_status === this.selectedStatus;
      const matchesMethod = !this.selectedPaymentMethod || payment.payment_method === this.selectedPaymentMethod;

      return matchesSearch && matchesStatus && matchesMethod;
    });
    
    console.log('Filters applied - filtered payments:', this.filteredPayments.length);
    console.log('Total pages after filter:', this.totalPages);
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onStatusFilter(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onMethodFilter(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedPaymentMethod = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  viewPayment(payment: PaymentRecord): void {
    this.selectedPayment = payment;
    this.showViewModal = true;
  }

  editPayment(payment: PaymentRecord): void {
    this.selectedPayment = payment;
    this.showEditModal = true;
  }

  deletePayment(payment: PaymentRecord): void {
    this.selectedPayment = payment;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.selectedPayment) return;

    this.paymentService.deletePayment(this.selectedPayment.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadPayments();
          this.showDeleteModal = false;
          this.selectedPayment = null;
        } else {
          this.error = 'Failed to delete payment';
        }
      },
      error: (error) => {
        console.error('Error deleting payment:', error);
        this.error = 'Failed to delete payment. Please try again.';
      }
    });
  }

  refundPayment(payment: PaymentRecord): void {
    this.selectedPayment = payment;
    this.refundAmount = payment.amount;
    this.refundReason = '';
    this.showRefundModal = true;
  }

  confirmRefund(): void {
    if (!this.selectedPayment) return;

    const refundData = {
      refund_amount: this.refundAmount,
      refund_reason: this.refundReason
    };

    this.paymentService.processRefund(this.selectedPayment.id, refundData).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadPayments();
          this.showRefundModal = false;
          this.selectedPayment = null;
          this.refundAmount = 0;
          this.refundReason = '';
        } else {
          this.error = 'Failed to process refund';
        }
      },
      error: (error) => {
        console.error('Error processing refund:', error);
        this.error = 'Failed to process refund. Please try again.';
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'refunded': return 'text-blue-600 bg-blue-100';
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  getMethodColor(method: string): string {
    switch (method) {
      case 'UPI': return 'text-purple-600 bg-purple-100';
      case 'Card': return 'text-blue-600 bg-blue-100';
      case 'Cash': return 'text-green-600 bg-green-100';
      case 'Netbanking': return 'text-orange-600 bg-orange-100';
      case 'Wallet': return 'text-pink-600 bg-pink-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) {
      return 'N/A';
    }
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(amount: number | undefined): string {
    if (amount === undefined || amount === null) {
      return '₹0.00';
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  // Pagination methods
  get paginatedPayments(): PaymentRecord[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredPayments.slice(startIndex, endIndex);
  }

  // Math function for template
  get Math() {
    return Math;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredPayments.length / this.itemsPerPage);
  }

  get pages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}