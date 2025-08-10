import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { ReportService, CustomerReportData, RevenueReportData, BookingReportData } from '../../services/report.service';

Chart.register(...registerables);

// Use interfaces from report service
type Customer = CustomerReportData;
type Revenue = RevenueReportData;
type Booking = BookingReportData;

interface ReportCell {
  displayValue: string;
  value?: any;
  isAmount?: boolean;
  isTotalLabel?: boolean;
  isNewCustomer?: boolean;
}

@Component({
  selector: 'app-report-management',
  templateUrl: './report-management.component.html',
  styleUrls: ['./report-management.component.css'],
  imports: [CommonModule, FormsModule]
})
export class ReportManagementComponent implements OnInit, AfterViewInit, OnDestroy {
  // Revenue report pagination
  revenuePage: number = 1;
  revenuePageSize: number = 10;
  get revenueTotalPages(): number {
    return Math.ceil(this._allRevenueRows.length / this.revenuePageSize) || 1;
  }

  // Internal storage for all revenue rows before pagination
  private _allRevenueRows: ReportCell[][] = [];

  goToRevenuePage(page: number): void {
    if (page < 1 || page > this.revenueTotalPages) return;
    this.revenuePage = page;
    this.displayRevenueReport();
  }

  getRevenuePaginationPages(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.revenuePage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(this.revenueTotalPages, startPage + maxVisiblePages - 1);
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }
  @ViewChild('revenueChart') revenueChartRef!: ElementRef;
  private revenueChart!: Chart;

  currentReportType: string = 'customer';

  // Customer report parameters
  customerSearchTerm: string = '';
  customerSortOption: string = '';
  customerRegistrationPeriod: string = 'all';
  customerFromDate: string = '';
  customerToDate: string = '';
  customerDateError: string = '';
  customerStatusFilter: string = 'all';
  aadhaarStatusFilter: string = 'all';
  dlStatusFilter: string = 'all';
  customerSortField: string = '';
  customerSortDirection: string = 'asc';

  // Booking report parameters
  bookingSearchTerm: string = '';
  bookingSortOption: string = '';
  bookingPeriod: string = 'today';
  bookingFromDate: string = '';
  bookingToDate: string = '';
  bookingDateError: string = '';
  bookingStatusFilter: string = 'all';
  paymentStatusFilter: string = 'all';
  carTypeFilter: string = 'all';
  bookingSortField: string = '';
  bookingSortDirection: string = 'asc';

  // Revenue report parameters
  revenuePeriod: string = 'monthly';
  revenueMonth: string = '';
  revenueYear: string = '';
  fromDate: string = '';
  toDate: string = '';
  fromDateError: string = '';
  toDateError: string = '';
  totalRevenue: number = 0;
  totalBookings: number = 0;

  // Pagination
  customerPage: number = 1;
  customerPageSize: number = 10;
  // For template compatibility with modern pagination UI
  get customersPerPage(): number {
    return this.customerPageSize;
  }
  get customerTotalItems(): number {
    return this.filteredCustomerData.length;
  }
  // For template compatibility with Math.min
  min(a: number, b: number): number {
    return Math.min(a, b);
  }
  bookingPage: number = 1;
  bookingPageSize: number = 10;

  // UI states
  isLoading: boolean = false;
  errorMessage: string = '';
  showReportDisplay: boolean = false;
  
  // Report display data
  reportTitle: string = '';
  reportMeta: string = '';
  reportHeaders: string[] = [];
  reportData: ReportCell[][] = [];
  reportFooter: ReportCell[] = [];

  // Months and years for revenue report
  months = [
    { value: '01', name: 'January' },
    { value: '02', name: 'February' },
    { value: '03', name: 'March' },
    { value: '04', name: 'April' },
    { value: '05', name: 'May' },
    { value: '06', name: 'June' },
    { value: '07', name: 'July' },
    { value: '08', name: 'August' },
    { value: '09', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];

  years: number[] = [];
  
  customerData: Customer[] = [];
  revenueData: Revenue[] = [];
  bookingData: Booking[] = [];

  filteredCustomerData: Customer[] = [];
  filteredRevenueData: Revenue[] = [];
  filteredBookingData: Booking[] = [];

  // Global search term
  globalSearchTerm: string = '';

  constructor(private reportService: ReportService) {
    // Initialize years for revenue report dropdown
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= currentYear - 5; year--) {
      this.years.push(year);
    }
  }

  ngOnInit(): void {
    this.initDatePickers();
    this.initBookingDatePickers();
    // Removed calls to non-existent methods to clear errors
  }

  ngAfterViewInit(): void {
    // Initialize chart after view is ready
    if (this.currentReportType === 'revenue') {
      setTimeout(() => {
        this.initRevenueChart();
      }, 500);
    }
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }

  onReportTypeChange(): void {
    this.showReportDisplay = false;
    this.errorMessage = '';
    
    if (this.currentReportType === 'revenue') {
      this.initDatePickers();
      setTimeout(() => {
        this.initRevenueChart();
      }, 500);
    } else if (this.currentReportType === 'booking') {
      this.initBookingDatePickers();
    }
  }

  initRevenueChart(): void {
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }

    const ctx = this.revenueChartRef?.nativeElement?.getContext('2d');
    if (!ctx) return;

    // Group data by date for the chart
    const groupedData = this.groupRevenueData();

    this.revenueChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: groupedData.labels,
        datasets: [
          {
            label: 'Revenue (₹)',
            data: groupedData.amounts,
            backgroundColor: 'rgba(79, 70, 229, 0.7)',
            borderColor: 'rgba(79, 70, 229, 1)',
            borderWidth: 1
          },
          {
            label: 'Bookings',
            data: groupedData.bookings,
            backgroundColor: 'rgba(16, 185, 129, 0.7)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 1,
            type: 'line',
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Revenue (₹)'
            }
          },
          y1: {
            beginAtZero: true,
            position: 'right',
            title: {
              display: true,
              text: 'Bookings'
            },
            grid: {
              drawOnChartArea: false
            }
          }
        }
      }
    });
  }

  groupRevenueData(): { labels: string[], amounts: number[], bookings: number[] } {
    const result = {
      labels: [] as string[],
      amounts: [] as number[],
      bookings: [] as number[]
    };

    if (this.revenuePeriod === 'monthly') {
      // Group by day for monthly view
      const daysInMonth = new Date(parseInt(this.revenueYear), parseInt(this.revenueMonth), 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${this.revenueYear}-${this.revenueMonth}-${day.toString().padStart(2, '0')}`;
        const dayData = this.filteredRevenueData.filter(item => item.date === dateStr);
        
        result.labels.push(day.toString());
        result.amounts.push(dayData.reduce((sum, item) => sum + item.amount, 0));
        result.bookings.push(dayData.reduce((sum, item) => sum + item.bookings, 0));
      }
    } else if (this.revenuePeriod === 'yearly') {
      // Group by month for yearly view
      for (let month = 1; month <= 12; month++) {
        const monthStr = month.toString().padStart(2, '0');
        const monthData = this.filteredRevenueData.filter(item => {
          const dateParts = item.date.split('-');
          return dateParts[0] === this.revenueYear && dateParts[1] === monthStr;
        });
        
        result.labels.push(this.months[month - 1].name);
        result.amounts.push(monthData.reduce((sum, item) => sum + item.amount, 0));
        result.bookings.push(monthData.reduce((sum, item) => sum + item.bookings, 0));
      }
    } else {
      // For custom range, show all dates
      this.filteredRevenueData.forEach(item => {
        result.labels.push(new Date(item.date).toLocaleDateString());
        result.amounts.push(item.amount);
        result.bookings.push(item.bookings);
      });
    }

    return result;
  }

  initDatePickers(): void {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    this.fromDate = this.formatDate(thirtyDaysAgo);
    this.toDate = this.formatDate(today);
  }

  initBookingDatePickers(): void {
    const today = new Date();
    this.bookingFromDate = this.formatDate(today);
    this.bookingToDate = this.formatDate(today);
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onRevenuePeriodChange(): void {
    if (this.revenuePeriod === 'monthly') {
      const today = new Date();
      this.revenueMonth = (today.getMonth() + 1).toString().padStart(2, '0');
      this.revenueYear = today.getFullYear().toString();
    } else if (this.revenuePeriod === 'yearly') {
      this.revenueYear = new Date().getFullYear().toString();
    }
    
    if (this.currentReportType === 'revenue') {
      this.filterRevenueData();
      this.displayRevenueReport();
      setTimeout(() => {
        this.initRevenueChart();
      }, 100);
    }
  }

  filterCustomerData(): void {
    // For database-driven reports, filtering is handled by the backend
    // This method is kept for compatibility but now triggers a new API call
    this.loadCustomerReport();
  }

  sortCustomerData(field: string): void {
    if (!field) return;
    
    // Convert field to match customer data property names
    const sortField = field.toLowerCase().replace(' ', '');
    
    // Toggle direction if sorting the same field
    if (this.customerSortField === sortField) {
      this.customerSortDirection = this.customerSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.customerSortField = sortField;
      this.customerSortDirection = 'asc';
    }
    
    this.filteredCustomerData.sort((a, b) => {
      let valueA: any, valueB: any;
      
      switch(sortField) {
        case 'id':
          valueA = a.id;
          valueB = b.id;
          break;
        case 'name':
          valueA = a.name.toLowerCase();
          valueB = b.name.toLowerCase();
          break;
        case 'username':
          valueA = a.username.toLowerCase();
          valueB = b.username.toLowerCase();
          break;
        case 'registrationdate':
          valueA = new Date(a.registrationDate).getTime();
          valueB = new Date(b.registrationDate).getTime();
          break;
        case 'paidamount':
          valueA = a.paid;
          valueB = b.paid;
          break;
        case 'dueamount':
          valueA = a.due;
          valueB = b.due;
          break;
        case 'totalamount':
          valueA = a.paid + a.due;
          valueB = b.paid + b.due;
          break;
        case 'totaltrips':
          valueA = a.totalTrips;
          valueB = b.totalTrips;
          break;
        default:
          return 0;
      }
      
      if (valueA < valueB) {
        return this.customerSortDirection === 'asc' ? -1 : 1;
      } else if (valueA > valueB) {
        return this.customerSortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  validateDateRange(): boolean {
    const from = new Date(this.fromDate);
    const to = new Date(this.toDate);
    const today = new Date();
    
    this.fromDateError = '';
    this.toDateError = '';
    
    let isValid = true;
    
    if (!this.fromDate) {
      this.fromDateError = 'Please select a from date';
      isValid = false;
    }
    
    if (!this.toDate) {
      this.toDateError = 'Please select a to date';
      isValid = false;
    }
    
    if (this.fromDate && this.toDate) {
      if (from > to) {
        this.toDateError = 'To date must be after from date';
        isValid = false;
      }
      
      if (from > today || to > today) {
        this.toDateError = 'Dates cannot be in the future';
        isValid = false;
      }
    }
    
    return isValid;
  }

  validateBookingDateRange(): boolean {
    const from = new Date(this.bookingFromDate);
    const to = new Date(this.bookingToDate);
    const today = new Date();
    
    this.bookingDateError = '';
    
    let isValid = true;
    
    if (this.bookingPeriod === 'custom' && !this.bookingFromDate) {
      this.bookingDateError = 'Please select a from date';
      isValid = false;
    }
    
    if (this.bookingPeriod === 'custom' && !this.bookingToDate) {
      this.bookingDateError = 'Please select a to date';
      isValid = false;
    }
    
    if (this.bookingFromDate && this.bookingToDate) {
      if (from > to) {
        this.bookingDateError = 'To date must be after from date';
        isValid = false;
      }
      
      if (from > today || to > today) {
        this.bookingDateError = 'Dates cannot be in the future';
        isValid = false;
      }
    }
    
    return isValid;
  }

  filterRevenueData(): void {
    // For database-driven reports, filtering is handled by the backend
    // This method is kept for compatibility but now triggers a new API call
    this.loadRevenueReport();
  }

  filterBookingData(): void {
    // For database-driven reports, filtering is handled by the backend
    // This method is kept for compatibility but now triggers a new API call
    this.loadBookingReport();
  }

  sortBookingData(field: string): void {
    if (!field) return;
    
    // Convert field to match booking data property names
    const sortField = field.toLowerCase().replace(' ', '');
    
    // Toggle direction if sorting the same field
    if (this.bookingSortField === sortField) {
      this.bookingSortDirection = this.bookingSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.bookingSortField = sortField;
      this.bookingSortDirection = 'asc';
    }
    
    this.filteredBookingData.sort((a, b) => {
      let valueA: any, valueB: any;
      
      switch(sortField) {
        case 'id':
          valueA = a.id;
          valueB = b.id;
          break;
        case 'customername':
          valueA = a.customerName.toLowerCase();
          valueB = b.customerName.toLowerCase();
          break;
        case 'carname':
          valueA = a.carName.toLowerCase();
          valueB = b.carName.toLowerCase();
          break;
        case 'bookingdate':
          valueA = new Date(a.bookingDate).getTime();
          valueB = new Date(b.bookingDate).getTime();
          break;
        case 'pickupdate':
          valueA = new Date(a.pickupDate).getTime();
          valueB = new Date(b.pickupDate).getTime();
          break;
        case 'returndate':
          valueA = new Date(a.returnDate).getTime();
          valueB = new Date(b.returnDate).getTime();
          break;
        case 'amount':
          valueA = a.amount;
          valueB = b.amount;
          break;
        case 'status':
          valueA = a.status.toLowerCase();
          valueB = b.status.toLowerCase();
          break;
        case 'paymentstatus':
          valueA = a.paymentStatus.toLowerCase();
          valueB = b.paymentStatus.toLowerCase();
          break;
        case 'totaldays':
          const daysA = Math.ceil((new Date(a.returnDate).getTime() - new Date(a.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
          const daysB = Math.ceil((new Date(b.returnDate).getTime() - new Date(b.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
          valueA = daysA;
          valueB = daysB;
          break;
        default:
          return 0;
      }
      
      if (valueA < valueB) {
        return this.bookingSortDirection === 'asc' ? -1 : 1;
      } else if (valueA > valueB) {
        return this.bookingSortDirection === 'asc' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  generateReport(): void {
    this.errorMessage = '';
    
    if (this.currentReportType === 'revenue' && this.revenuePeriod === 'custom' && !this.validateDateRange()) {
      return;
    }
    
    if (this.currentReportType === 'booking' && this.bookingPeriod === 'custom' && !this.validateBookingDateRange()) {
      return;
    }
    
    this.isLoading = true;
    this.showReportDisplay = false;
    
    try {
      if (this.currentReportType === 'customer') {
        this.loadCustomerReport();
      } else if (this.currentReportType === 'revenue') {
        this.loadRevenueReport();
      } else if (this.currentReportType === 'booking') {
        this.loadBookingReport();
      }
    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'An error occurred while generating the report: ' + (error as Error).message;
      console.error(error);
    }
  }

  loadCustomerReport(): void {
    const params = {
      searchTerm: this.customerSearchTerm,
      statusFilter: this.customerStatusFilter,
      aadhaarStatusFilter: this.aadhaarStatusFilter,
      dlStatusFilter: this.dlStatusFilter,
      fromDate: this.customerFromDate,
      toDate: this.customerToDate,
      sortField: this.customerSortField || 'created_at',
      sortDirection: this.customerSortDirection || 'DESC',
      page: this.customerPage,
      pageSize: this.customerPageSize
    };

    this.reportService.getCustomerReport(params).subscribe({
      next: (response) => {
        this.customerData = response.data;
        this.filteredCustomerData = response.data;
        // Update pagination info from response
        if (response.total !== undefined) {
          // Calculate total pages based on response
          const totalPages = Math.ceil(response.total / this.customerPageSize);
          // Update current page if it exceeds total pages
          if (this.customerPage > totalPages && totalPages > 0) {
            this.customerPage = totalPages;
          }
        }
        this.displayCustomerReport();
        this.isLoading = false;
        this.showReportDisplay = true;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load customer report: ' + error.message;
        console.error('Customer report error:', error);
      }
    });
  }

  loadRevenueReport(): void {
    const params = {
      period: this.revenuePeriod,
      month: this.revenueMonth,
      year: this.revenueYear,
      fromDate: this.fromDate,
      toDate: this.toDate
    };

    this.reportService.getRevenueReport(params).subscribe({
      next: (response) => {
        this.revenueData = response.data;
        this.filteredRevenueData = response.data;
        this.totalRevenue = response.totalRevenue || 0;
        this.totalBookings = response.totalBookings || 0;
        this.displayRevenueReport();
        setTimeout(() => {
          this.initRevenueChart();
        }, 100);
        this.isLoading = false;
        this.showReportDisplay = true;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load revenue report: ' + error.message;
        console.error('Revenue report error:', error);
      }
    });
  }

  loadBookingReport(): void {
    const params = {
      searchTerm: this.bookingSearchTerm,
      statusFilter: this.bookingStatusFilter,
      paymentStatusFilter: this.paymentStatusFilter,
      carTypeFilter: this.carTypeFilter,
      fromDate: this.bookingFromDate,
      toDate: this.bookingToDate,
      sortField: this.bookingSortField || 'created_at',
      sortDirection: this.bookingSortDirection || 'DESC',
      page: this.bookingPage,
      pageSize: this.bookingPageSize
    };

    this.reportService.getBookingReport(params).subscribe({
      next: (response) => {
        this.bookingData = response.data;
        this.filteredBookingData = response.data;
        // Update pagination info from response
        if (response.total !== undefined) {
          // Calculate total pages based on response
          const totalPages = Math.ceil(response.total / this.bookingPageSize);
          // Update current page if it exceeds total pages
          if (this.bookingPage > totalPages && totalPages > 0) {
            this.bookingPage = totalPages;
          }
        }
        this.displayBookingReport();
        this.isLoading = false;
        this.showReportDisplay = true;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load booking report: ' + error.message;
        console.error('Booking report error:', error);
      }
    });
  }

  resetFilters() {
    // Reset all filter fields to default
    this.customerSearchTerm = '';
    this.customerSortOption = '';
    this.customerRegistrationPeriod = 'all';
    this.customerFromDate = '';
    this.customerToDate = '';
    this.customerDateError = '';
    this.customerStatusFilter = 'all';
    this.aadhaarStatusFilter = 'all';
    this.dlStatusFilter = 'all';
    this.bookingSearchTerm = '';
    this.bookingSortOption = '';
    this.bookingPeriod = '7days';
    this.bookingFromDate = '';
    this.bookingToDate = '';
    this.bookingDateError = '';
    this.bookingStatusFilter = 'all';
    this.paymentStatusFilter = 'all';
    this.carTypeFilter = 'all';
    this.revenuePeriod = 'monthly';
    this.revenueMonth = '';
    this.revenueYear = '';
    this.fromDate = '';
    this.toDate = '';
    this.fromDateError = '';
    this.toDateError = '';
    this.globalSearchTerm = '';
    
    // Reload data with reset filters
    if (this.currentReportType === 'customer') {
      this.loadCustomerReport();
    } else if (this.currentReportType === 'revenue') {
      this.loadRevenueReport();
    } else if (this.currentReportType === 'booking') {
      this.loadBookingReport();
    }
  }

  onGlobalSearch() {
    if (!this.globalSearchTerm) {
      this.generateReport();
      return;
    }
    const term = this.globalSearchTerm.toLowerCase();
    if (this.currentReportType === 'customer') {
      this.reportData = this.reportData.filter(row => row.some(cell => (cell.displayValue || '').toString().toLowerCase().includes(term)));
    } else if (this.currentReportType === 'booking') {
      this.reportData = this.reportData.filter(row => row.some(cell => (cell.displayValue || '').toString().toLowerCase().includes(term)));
    } else if (this.currentReportType === 'revenue') {
      this.reportData = this.reportData.filter(row => row.some(cell => (cell.displayValue || '').toString().toLowerCase().includes(term)));
    }
  }

  get customerTotalPages(): number {
    // For database-driven reports, total pages come from the API response
    // This will be updated when data is loaded
    return Math.ceil((this.filteredCustomerData.length || 0) / this.customerPageSize) || 1;
  }

  get bookingTotalPages(): number {
    // For database-driven reports, total pages come from the API response
    // This will be updated when data is loaded
    return Math.ceil((this.filteredBookingData.length || 0) / this.bookingPageSize) || 1;
  }

  getPaginationPages(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.customerPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(this.customerTotalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getBookingPaginationPages(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.bookingPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(this.bookingTotalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  isNewCustomer(rowIndex: number): boolean {
    const startIdx = (this.customerPage - 1) * this.customerPageSize;
    const customer = this.filteredCustomerData[startIdx + rowIndex];
    if (!customer) return false;
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const regDate = new Date(customer.registrationDate);
    
    return regDate >= thirtyDaysAgo;
  }

  isBlockedCustomer(rowIndex: number): boolean {
    const startIdx = (this.customerPage - 1) * this.customerPageSize;
    const customer = this.filteredCustomerData[startIdx + rowIndex];
    return customer?.status === 'Blocked';
  }

  displayCustomerReport(): void {
    this.reportTitle = 'Customer Report';
    this.reportMeta = `Generated on ${new Date().toLocaleString()} | ${this.filteredCustomerData.length} records`;
    this.reportHeaders = [
      'Customer ID',
      'Customer Name',
      'Username',
      'Mobile',
      'Email',
      'Status',
      'Aadhaar Status',
      'DL Status',
      'Registration Date',
      'Last Rental',
      'Total Trips',
      'Paid Amount',
      'Due Amount',
      'Total Amount',
      'Print'
    ];

    const startIdx = (this.customerPage - 1) * this.customerPageSize;
    const endIdx = startIdx + this.customerPageSize;
    const pageData = this.filteredCustomerData.slice(startIdx, endIdx);

    this.reportData = pageData.map(customer => {
      return [
        { displayValue: customer.id.toString() },
        { displayValue: customer.name },
        { displayValue: customer.username },
        { displayValue: customer.mobile },
        { displayValue: customer.email },
        { displayValue: customer.status },
        { displayValue: customer.aadhaarStatus },
        { displayValue: customer.dlStatus },
        { displayValue: new Date(customer.registrationDate).toLocaleDateString() },
        { displayValue: customer.lastRental || 'N/A' },
        { displayValue: customer.totalTrips.toString() },
        { displayValue: '₹' + customer.paid.toFixed(2), value: customer.paid, isAmount: true },
        { displayValue: '₹' + customer.due.toFixed(2), value: customer.due, isAmount: true },
        { displayValue: '₹' + (customer.paid + customer.due).toFixed(2), value: customer.paid + customer.due, isAmount: true },
        { displayValue: '', value: customer.id } // Print action
      ];
    });

    const totalPaid = this.filteredCustomerData.reduce((sum, customer) => sum + customer.paid, 0);
    const totalDue = this.filteredCustomerData.reduce((sum, customer) => sum + customer.due, 0);
    const totalAmount = totalPaid + totalDue;

    this.reportFooter = [
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: 'Totals:', isTotalLabel: true },
      { displayValue: '₹' + totalPaid.toFixed(2), value: totalPaid, isAmount: true },
      { displayValue: '₹' + totalDue.toFixed(2), value: totalDue, isAmount: true },
      { displayValue: '₹' + totalAmount.toFixed(2), value: totalAmount, isAmount: true },
      { displayValue: '', isTotalLabel: false }
    ];
  }

  displayBookingReport(): void {
    this.reportTitle = 'Booking Report';
    let dateRangeText = '';
    
    if (this.bookingPeriod === 'today') {
      dateRangeText = 'Today';
    } else if (this.bookingPeriod === '7days') {
      dateRangeText = 'Last 7 Days';
    } else if (this.bookingPeriod === '15days') {
      dateRangeText = 'Last 15 Days';
    } else if (this.bookingPeriod === '30days') {
      dateRangeText = 'Last 30 Days';
    } else {
      dateRangeText = `${this.bookingFromDate} to ${this.bookingToDate}`;
    }
    
    this.reportMeta = `Generated on ${new Date().toLocaleString()} | ${this.filteredBookingData.length} records | ${dateRangeText}`;
    
    this.reportHeaders = [
      'Booking ID', 
      'Customer Name', 
      'Car Name', 
      'Car Type',
      'Booking Date', 
      'Pickup Date', 
      'Return Date', 
      'Total Days',
      'Price/Day',
      'Total Price',
      'Booking Status', 
      'Payment Status'
    ];

    const startIdx = (this.bookingPage - 1) * this.bookingPageSize;
    const endIdx = startIdx + this.bookingPageSize;
    const pageData = this.filteredBookingData.slice(startIdx, endIdx);

    this.reportData = pageData.map(booking => {
      const totalDays = Math.ceil((new Date(booking.returnDate).getTime() - new Date(booking.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
      
      return [
        { displayValue: booking.id.toString() },
        { displayValue: booking.customerName },
        { displayValue: booking.carName },
        { displayValue: booking.carType.charAt(0).toUpperCase() + booking.carType.slice(1) },
        { displayValue: new Date(booking.bookingDate).toLocaleDateString() },
        { displayValue: new Date(booking.pickupDate).toLocaleDateString() },
        { displayValue: new Date(booking.returnDate).toLocaleDateString() },
        { displayValue: totalDays.toString() },
        { displayValue: booking.pricePerDay.toFixed(2), value: booking.pricePerDay, isAmount: true },
        { displayValue: booking.amount.toFixed(2), value: booking.amount, isAmount: true },
        { displayValue: booking.status },
        { displayValue: booking.paymentStatus }
      ];
    });

    const totalAmount = this.filteredBookingData.reduce((sum, booking) => sum + booking.amount, 0);
    const totalBookings = this.filteredBookingData.length;

    this.reportFooter = [
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '₹' + totalAmount.toFixed(2), value: totalAmount, isAmount: true },
      { displayValue: '', isTotalLabel: false },
      { displayValue: '', isTotalLabel: false }
    ];
  }

  displayRevenueReport(): void {
    if (this.revenuePeriod === 'monthly') {
      this.reportTitle = `Monthly Revenue Report - ${this.months.find(m => m.value === this.revenueMonth)?.name} ${this.revenueYear}`;
    } else if (this.revenuePeriod === 'yearly') {
      this.reportTitle = `Yearly Revenue Report - ${this.revenueYear}`;
    } else {
      this.reportTitle = 'Revenue Report';
    }
    this.reportMeta = `Generated on ${new Date().toLocaleString()} | ${this.filteredRevenueData.length} records`;
    if (this.revenuePeriod === 'custom') {
      this.reportMeta += ` | ${this.fromDate} to ${this.toDate}`;
    }
    this.reportHeaders = ['Date', 'Revenue (₹)', 'Bookings'];
    let allRows: ReportCell[][] = [];
    if (this.revenuePeriod === 'monthly') {
      const daysInMonth = new Date(parseInt(this.revenueYear), parseInt(this.revenueMonth), 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${this.revenueYear}-${this.revenueMonth}-${day.toString().padStart(2, '0')}`;
        const dayData = this.filteredRevenueData.filter(item => item.date === dateStr);
        allRows.push([
          { displayValue: day.toString() },
          { displayValue: (dayData.reduce((sum, item) => sum + item.amount, 0)).toFixed(2), value: dayData.reduce((sum, item) => sum + item.amount, 0), isAmount: true },
          { displayValue: (dayData.reduce((sum, item) => sum + item.bookings, 0)).toString() }
        ]);
      }
    } else if (this.revenuePeriod === 'yearly') {
      for (let month = 1; month <= 12; month++) {
        const monthStr = month.toString().padStart(2, '0');
        const monthData = this.filteredRevenueData.filter(item => {
          const dateParts = item.date.split('-');
          return dateParts[0] === this.revenueYear && dateParts[1] === monthStr;
        });
        allRows.push([
          { displayValue: this.months[month - 1].name },
          { displayValue: (monthData.reduce((sum, item) => sum + item.amount, 0)).toFixed(2), value: monthData.reduce((sum, item) => sum + item.amount, 0), isAmount: true },
          { displayValue: (monthData.reduce((sum, item) => sum + item.bookings, 0)).toString() }
        ]);
      }
    } else {
      allRows = this.filteredRevenueData.map(item => [
        { displayValue: new Date(item.date).toLocaleDateString() },
        { displayValue: item.amount.toFixed(2), value: item.amount, isAmount: true },
        { displayValue: item.bookings.toString() }
      ]);
    }
    this._allRevenueRows = allRows;
    const startIdx = (this.revenuePage - 1) * this.revenuePageSize;
    const endIdx = startIdx + this.revenuePageSize;
    this.reportData = this._allRevenueRows.slice(startIdx, endIdx);
    this.reportFooter = [
      { displayValue: 'Totals:', isTotalLabel: true },
      { displayValue: this.totalRevenue.toFixed(2), value: this.totalRevenue, isAmount: true },
      { displayValue: this.totalBookings.toString() }
    ];
  }

  // Pagination controls
  goToCustomerPage(page: number): void {
    if (page < 1) return;
    this.customerPage = page;
    this.loadCustomerReport();
  }

  goToBookingPage(page: number): void {
    if (page < 1) return;
    this.bookingPage = page;
    this.loadBookingReport();
  }

  printSingleCustomer(customerId: number): void {
    const customer = this.customerData.find(c => c.id === customerId);
    if (!customer) return;
    
    const total = customer.paid + customer.due;
    const printContent = `
      <div class="p-4">
        <h1 class="text-2xl font-bold mb-2">Customer Report</h1>
        <p class="text-sm mb-4">Generated on ${new Date().toLocaleString()}</p>
        
        <div class="mb-4">
          <h2 class="text-lg font-semibold mb-2">Customer Details</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p class="font-medium">Customer ID:</p>
              <p>${customer.id}</p>
            </div>
            <div>
              <p class="font-medium">Name:</p>
              <p>${customer.name}</p>
            </div>
            <div>
              <p class="font-medium">Username:</p>
              <p>${customer.username}</p>
            </div>
            <div>
              <p class="font-medium">Mobile:</p>
              <p>${customer.mobile}</p>
            </div>
            <div>
              <p class="font-medium">Email:</p>
              <p>${customer.email}</p>
            </div>
            <div>
              <p class="font-medium">Status:</p>
              <p>${customer.status}</p>
            </div>
            <div>
              <p class="font-medium">Registration Date:</p>
              <p>${new Date(customer.registrationDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p class="font-medium">Last Rental:</p>
              <p>${customer.lastRental || 'N/A'}</p>
            </div>
            <div>
              <p class="font-medium">Total Trips:</p>
              <p>${customer.totalTrips}</p>
            </div>
            <div>
              <p class="font-medium">Aadhaar Status:</p>
              <p>${customer.aadhaarStatus}</p>
            </div>
            <div>
              <p class="font-medium">DL Status:</p>
              <p>${customer.dlStatus}</p>
            </div>
          </div>
        </div>
        
        <div>
          <h2 class="text-lg font-semibold mb-2">Payment Summary</h2>
          <table class="w-full border-collapse">
            <thead>
              <tr>
                <th class="text-left p-2 border">Paid Amount</th>
                <th class="text-left p-2 border">Due Amount</th>
                <th class="text-left p-2 border">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="p-2 border">₹${customer.paid.toFixed(2)}</td>
                <td class="p-2 border ${customer.due > 0 ? 'text-red-600' : 'text-green-600'}">₹${customer.due.toFixed(2)}</td>
                <td class="p-2 border">₹${total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="mt-4 text-xs text-gray-500">
          <p>Printed from Car Rental System Admin Dashboard</p>
        </div>
      </div>
    `;
    this.openPrintWindow(printContent, 'Customer Report');
  }

  printReport(): void {
    if (this.currentReportType === 'customer') {
      this.printCustomerReport();
    } else if (this.currentReportType === 'revenue') {
      this.printRevenueReport();
    } else if (this.currentReportType === 'booking') {
      this.printBookingReport();
    }
  }

  printCustomerReport(): void {
    this.filterCustomerData();
    
    const totalPaid = this.filteredCustomerData.reduce((sum, customer) => sum + customer.paid, 0);
    const totalDue = this.filteredCustomerData.reduce((sum, customer) => sum + customer.due, 0);
    const totalAmount = totalPaid + totalDue;
    
    let printContent = `
      <div class="p-4">
        <h1 class="text-2xl font-bold mb-2">Customer Report</h1>
        <p class="text-sm mb-4">Generated on ${new Date().toLocaleString()} | ${this.filteredCustomerData.length} records</p>
        
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="text-left p-2 border">ID</th>
              <th class="text-left p-2 border">Name</th>
              <th class="text-left p-2 border">Mobile</th>
              <th class="text-left p-2 border">Status</th>
              <th class="text-left p-2 border">Reg. Date</th>
              <th class="text-left p-2 border">Trips</th>
              <th class="text-left p-2 border">Paid (₹)</th>
              <th class="text-left p-2 border">Due (₹)</th>
              <th class="text-left p-2 border">Total (₹)</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    this.filteredCustomerData.forEach(customer => {
      printContent += `
        <tr>
          <td class="p-2 border">${customer.id}</td>
          <td class="p-2 border">${customer.name}</td>
          <td class="p-2 border">${customer.mobile}</td>
          <td class="p-2 border">${customer.status}</td>
          <td class="p-2 border">${new Date(customer.registrationDate).toLocaleDateString()}</td>
          <td class="p-2 border">${customer.totalTrips}</td>
          <td class="p-2 border">₹${customer.paid.toFixed(2)}</td>
          <td class="p-2 border ${customer.due > 0 ? 'text-red-600' : 'text-green-600'}">₹${customer.due.toFixed(2)}</td>
          <td class="p-2 border">₹${(customer.paid + customer.due).toFixed(2)}</td>
        </tr>
      `;
    });
    
    printContent += `
          </tbody>
          <tfoot>
            <tr>
              <td colspan="6" class="p-2 border text-right font-bold">Totals:</td>
              <td class="p-2 border font-bold">₹${totalPaid.toFixed(2)}</td>
              <td class="p-2 border font-bold ${totalDue > 0 ? 'text-red-600' : 'text-green-600'}">₹${totalDue.toFixed(2)}</td>
              <td class="p-2 border font-bold">₹${totalAmount.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        
        <div class="mt-4 text-xs text-gray-500">
          <p>Printed from Car Rental System Admin Dashboard</p>
        </div>
      </div>
    `;
    
    this.openPrintWindow(printContent, 'Customer Report');
  }

  printRevenueReport(): void {
    this.filterRevenueData();
    
    let printContent = `
      <div class="p-4">
        <h1 class="text-2xl font-bold mb-2">${this.reportTitle}</h1>
        <p class="text-sm mb-4">Generated on ${new Date().toLocaleString()} | ${this.filteredRevenueData.length} records</p>
        
        <div class="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-blue-50 p-3 rounded">
            <p class="text-sm text-blue-600">Total Revenue</p>
            <p class="text-xl font-bold">₹${this.totalRevenue.toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
          </div>
          <div class="bg-green-50 p-3 rounded">
            <p class="text-sm text-green-600">Total Bookings</p>
            <p class="text-xl font-bold">${this.totalBookings}</p>
          </div>
          <div class="bg-purple-50 p-3 rounded">
            <p class="text-sm text-purple-600">Avg. Revenue per Booking</p>
            <p class="text-xl font-bold">₹${(this.totalBookings > 0 ? this.totalRevenue / this.totalBookings : 0).toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
          </div>
        </div>
        
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="text-left p-2 border">Date</th>
              <th class="text-left p-2 border">Revenue (₹)</th>
              <th class="text-left p-2 border">Bookings</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    this.reportData.forEach(row => {
      printContent += `
        <tr>
          <td class="p-2 border">${row[0].displayValue}</td>
          <td class="p-2 border">₹${row[1].displayValue}</td>
          <td class="p-2 border">${row[2].displayValue}</td>
        </tr>
      `;
    });
    
    printContent += `
          </tbody>
          <tfoot>
            <tr>
              <td class="p-2 border text-right font-bold">Totals:</td>
              <td class="p-2 border font-bold">₹${this.totalRevenue.toFixed(2)}</td>
              <td class="p-2 border font-bold">${this.totalBookings}</td>
            </tr>
          </tfoot>
        </table>
        
        <div class="mt-4 text-xs text-gray-500">
          <p>Printed from Car Rental System Admin Dashboard</p>
        </div>
      </div>
    `;
    
    this.openPrintWindow(printContent, 'Revenue Report');
  }

  printBookingReport(): void {
    this.filterBookingData();
    
    const totalAmount = this.filteredBookingData.reduce((sum, booking) => sum + booking.amount, 0);
    const totalBookings = this.filteredBookingData.length;
    let dateRangeText = '';
    
    if (this.bookingPeriod === 'today') {
      dateRangeText = 'Today';
    } else if (this.bookingPeriod === '7days') {
      dateRangeText = 'Last 7 Days';
    } else if (this.bookingPeriod === '15days') {
      dateRangeText = 'Last 15 Days';
    } else if (this.bookingPeriod === '30days') {
      dateRangeText = 'Last 30 Days';
    } else {
      dateRangeText = `${this.bookingFromDate} to ${this.bookingToDate}`;
    }
    
    let printContent = `
      <div class="p-4">
        <h1 class="text-2xl font-bold mb-2">Booking Report</h1>
        <p class="text-sm mb-4">Generated on ${new Date().toLocaleString()} | ${totalBookings} records</p>
        <p class="text-sm mb-4">Date Range: ${dateRangeText}</p>
        
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="text-left p-2 border">Booking ID</th>
              <th class="text-left p-2 border">Customer</th>
              <th class="text-left p-2 border">Car</th>
              <th class="text-left p-2 border">Type</th>
              <th class="text-left p-2 border">Booking Date</th>
              <th class="text-left p-2 border">Pickup Date</th>
              <th class="text-left p-2 border">Return Date</th>
              <th class="text-left p-2 border">Days</th>
              <th class="text-left p-2 border">Price/Day</th>
              <th class="text-left p-2 border">Total (₹)</th>
              <th class="text-left p-2 border">Status</th>
              <th class="text-left p-2 border">Payment</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    this.filteredBookingData.forEach(booking => {
      const totalDays = Math.ceil((new Date(booking.returnDate).getTime() - new Date(booking.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
      
      printContent += `
        <tr>
          <td class="p-2 border">${booking.id}</td>
          <td class="p-2 border">${booking.customerName}</td>
          <td class="p-2 border">${booking.carName}</td>
          <td class="p-2 border">${booking.carType.charAt(0).toUpperCase() + booking.carType.slice(1)}</td>
          <td class="p-2 border">${new Date(booking.bookingDate).toLocaleDateString()}</td>
          <td class="p-2 border">${new Date(booking.pickupDate).toLocaleDateString()}</td>
          <td class="p-2 border">${new Date(booking.returnDate).toLocaleDateString()}</td>
          <td class="p-2 border">${totalDays}</td>
          <td class="p-2 border">₹${booking.pricePerDay.toFixed(2)}</td>
          <td class="p-2 border">₹${booking.amount.toFixed(2)}</td>
          <td class="p-2 border">${booking.status}</td>
          <td class="p-2 border">${booking.paymentStatus}</td>
        </tr>
      `;
    });
    
    printContent += `
          </tbody>
          <tfoot>
            <tr>
              <td colspan="9" class="p-2 border text-right font-bold">Totals:</td>
              <td class="p-2 border font-bold">₹${totalAmount.toFixed(2)}</td>
              <td class="p-2 border"></td>
              <td class="p-2 border"></td>
            </tr>
          </tfoot>
        </table>
        
        <div class="mt-4 text-xs text-gray-500">
          <p>Printed from Car Rental System Admin Dashboard</p>
        </div>
      </div>
    `;
    
    this.openPrintWindow(printContent, 'Booking Report');
  }

  openPrintWindow(content: string, title: string): void {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { padding: 8px 12px; border: 1px solid #ddd; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .text-red-600 { color: #dc2626; }
            .text-green-600 { color: #16a34a; }
            .text-blue-600 { color: #2563eb; }
            .text-purple-600 { color: #7c3aed; }
            .text-yellow-600 { color: #ca8a04; }
            .bg-blue-50 { background-color: #eff6ff; }
            .bg-green-50 { background-color: #f0fdf4; }
            .bg-purple-50 { background-color: #f5f3ff; }
            @page { size: auto; margin: 10mm; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${content}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.close();
              }, 100);
            };
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  }

  exportToCSV(): void {
    try {
      let csvContent = '';
      let data: any[] = [];
      
      if (this.currentReportType === 'customer') {
        // Customer report CSV
        const headers = [
          'Customer ID', 'Name', 'Username', 'Mobile', 'Email', 'Status', 
          'Aadhaar Status', 'DL Status', 'Registration Date', 'Last Rental', 
          'Total Trips', 'Paid Amount', 'Due Amount', 'Total Amount'
        ];
        
        csvContent += headers.join(',') + '\n';
        
        data = this.filteredCustomerData.map(customer => [
          customer.id,
          `"${customer.name}"`,
          customer.username,
          customer.mobile,
          customer.email,
          customer.status,
          customer.aadhaarStatus,
          customer.dlStatus,
          new Date(customer.registrationDate).toLocaleDateString(),
          customer.lastRental || 'N/A',
          customer.totalTrips,
          customer.paid.toFixed(2),
          customer.due.toFixed(2),
          (customer.paid + customer.due).toFixed(2)
        ]);
      } else if (this.currentReportType === 'booking') {
        // Booking report CSV
        const headers = [
          'Booking ID', 'Customer Name', 'Car Name', 'Car Type', 'Booking Date', 
          'Pickup Date', 'Return Date', 'Total Days', 'Price/Day', 'Total Price',
          'Booking Status', 'Payment Status'
        ];
        
        csvContent += headers.join(',') + '\n';
        
        data = this.filteredBookingData.map(booking => {
          const totalDays = Math.ceil((new Date(booking.returnDate).getTime() - new Date(booking.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
          
          return [
            booking.id,
            `"${booking.customerName}"`,
            `"${booking.carName}"`,
            booking.carType.charAt(0).toUpperCase() + booking.carType.slice(1),
            new Date(booking.bookingDate).toLocaleDateString(),
            new Date(booking.pickupDate).toLocaleDateString(),
            new Date(booking.returnDate).toLocaleDateString(),
            totalDays,
            booking.pricePerDay.toFixed(2),
            booking.amount.toFixed(2),
            booking.status,
            booking.paymentStatus
          ];
        });
      } else if (this.currentReportType === 'revenue') {
        // Revenue report CSV
        const headers = ['Date', 'Revenue', 'Bookings'];
        csvContent += headers.join(',') + '\n';
        
        data = this.reportData.map(row => [
          row[0].displayValue,
          row[1].displayValue,
          row[2].displayValue
        ]);
      }
      
      // Add data rows to CSV content
      data.forEach(row => {
        csvContent += row.join(',') + '\n';
      });
      
      // Create download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `${this.currentReportType}_report_${new Date().toISOString().slice(0, 10)}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      this.errorMessage = 'Error generating CSV: ' + (error as Error).message;
      console.error(error);
    }
  }

  exportToPDF(): void {
    try {
      const element = document.querySelector('.bg-white.rounded-lg.shadow-md.p-6') as HTMLElement;
      if (!element) {
        this.errorMessage = 'Could not find report content to export';
        return;
      }
      
      this.isLoading = true;
      
      html2canvas(element).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 295; // A4 height in mm
        const imgHeight = canvas.height * imgWidth / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        // Add new pages if content is longer than one page
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        
        pdf.save(`${this.currentReportType}_report_${new Date().toISOString().slice(0, 10)}.pdf`);
        this.isLoading = false;
      });
    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'Error generating PDF: ' + (error as Error).message;
      console.error(error);
    }
  }

  exportToExcel(): void {
    try {
      let data: any[] = [];
      const headers = this.reportHeaders;
      
      if (this.currentReportType === 'customer') {
        data = this.filteredCustomerData.map(customer => ({
          'Customer ID': customer.id,
          'Name': customer.name,
          'Username': customer.username,
          'Mobile': customer.mobile,
          'Email': customer.email,
          'Status': customer.status,
          'Aadhaar Status': customer.aadhaarStatus,
          'DL Status': customer.dlStatus,
          'Registration Date': new Date(customer.registrationDate).toLocaleDateString(),
          'Last Rental': customer.lastRental || 'N/A',
          'Total Trips': customer.totalTrips,
          'Paid Amount': customer.paid,
          'Due Amount': customer.due,
          'Total Amount': customer.paid + customer.due
        }));
      } else if (this.currentReportType === 'booking') {
        data = this.filteredBookingData.map(booking => {
          const totalDays = Math.ceil((new Date(booking.returnDate).getTime() - new Date(booking.pickupDate).getTime()) / (1000 * 60 * 60 * 24));
          
          return {
            'Booking ID': booking.id,
            'Customer Name': booking.customerName,
            'Car Name': booking.carName,
            'Car Type': booking.carType.charAt(0).toUpperCase() + booking.carType.slice(1),
            'Booking Date': new Date(booking.bookingDate).toLocaleDateString(),
            'Pickup Date': new Date(booking.pickupDate).toLocaleDateString(),
            'Return Date': new Date(booking.returnDate).toLocaleDateString(),
            'Total Days': totalDays,
            'Price/Day': booking.pricePerDay,
            'Total Price': booking.amount,
            'Booking Status': booking.status,
            'Payment Status': booking.paymentStatus
          };
        });
      } else if (this.currentReportType === 'revenue') {
        data = this.reportData.map(row => ({
          'Date': row[0].displayValue,
          'Revenue': row[1].value,
          'Bookings': parseInt(row[2].displayValue)
        }));
      }
      
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
      
      XLSX.writeFile(workbook, `${this.currentReportType}_report_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      this.errorMessage = 'Error generating Excel file: ' + (error as Error).message;
      console.error(error);
    }
  }
}