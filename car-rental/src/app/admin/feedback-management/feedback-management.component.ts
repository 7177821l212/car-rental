import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

interface Feedback {
  id: number;
  customerName: string;
  carModel: string;
  date: string;
  rating: number;
  content: string;
  status: 'unread' | 'responded' | 'read';
  adminResponse?: string;
  responseDate?: string;
  adminResponseEditLog?: Date;
  adminResponseEdited?: boolean;
  responseTimestamp?: number; // ms since epoch, for edit window
}

@Component({
  selector: 'app-feedback-management',
  templateUrl: './feedback-management.component.html',
  styleUrls: ['./feedback-management.component.css'],
  imports: [CommonModule,FormsModule,ReactiveFormsModule]
})
export class FeedbackManagementComponent implements OnInit {
  feedbackList: Feedback[] = [];
  filteredFeedback: Feedback[] = [];
  selectedFeedback: Feedback | null = null;
  responseText: string = '';
  notifyCustomer: boolean = true;
  
  // Filter options
  statusFilter: string = 'all';
  ratingFilter: string = 'all';
  searchQuery: string = '';

  // Stats
  totalFeedback = 0;
  averageRating = 0;
  unreadFeedback = 0;
  respondedPercentage = 0;

  // Modal states
  showResponseModal = false;
  showSettingsModal = false;
  showLogoutModal = false;

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 5;
  get totalPages(): number {
    return Math.ceil(this.filteredFeedback.length / this.itemsPerPage) || 1;
  }

  get paginatedFeedback(): Feedback[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredFeedback.slice(start, start + this.itemsPerPage);
  }

  ngOnInit(): void {
    // Remove beforeunload confirmation logic
    this.loadFeedbackData();
    this.calculateStats();
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }

  loadFeedbackData(): void {
    // In a real app, this would come from an API
    this.feedbackList = [
      {
        id: 1,
        customerName: 'Rajesh Kumar',
        carModel: 'Toyota Fortuner',
        date: '15 Jan 2024',
        rating: 4,
        content: 'The car was in excellent condition and the pickup process was smooth. However, the fuel gauge was not accurate which caused some inconvenience during my trip.',
        status: 'unread'
      },
      {
        id: 2,
        customerName: 'Priya Sharma',
        carModel: 'Honda City',
        date: '12 Jan 2024',
        rating: 5,
        content: 'Excellent service! The car was clean, well-maintained, and exactly as described. The staff was very helpful during both pickup and return.',
        status: 'responded',
        adminResponse: 'Thank you for your positive feedback, Priya! We\'re delighted to hear you had a great experience with our Honda City. We\'ll share your compliments with our team. Looking forward to serving you again soon!',
        responseDate: '14 Jan 2024'
      },
      {
        id: 3,
        customerName: 'Amit Patel',
        carModel: 'Hyundai Creta',
        date: '10 Jan 2024',
        rating: 2,
        content: 'The car had several issues - the AC wasn\'t working properly, there was a strange noise from the engine, and the interior wasn\'t clean. Very disappointed with this rental.',
        status: 'read'
      },
      {
        id: 4,
        customerName: 'Neha Gupta',
        carModel: 'Maruti Suzuki Swift',
        date: '8 Jan 2024',
        rating: 4.5,
        content: 'Overall good experience, but I suggest adding more pickup locations in the city. Also, the mobile app could be improved - it crashed a few times during my booking process.',
        status: 'read'
      }
    ];

    this.filteredFeedback = [...this.feedbackList];
  }

  calculateStats(): void {
    this.totalFeedback = this.feedbackList.length;
    
    const totalRatings = this.feedbackList.reduce((sum, feedback) => sum + feedback.rating, 0);
    this.averageRating = totalRatings / this.totalFeedback;
    
    this.unreadFeedback = this.feedbackList.filter(f => f.status === 'unread').length;
    
    const respondedCount = this.feedbackList.filter(f => f.status === 'responded').length;
    this.respondedPercentage = Math.round((respondedCount / this.totalFeedback) * 100);
  }

  // Only allow edit if: has response, not already edited, and within 1 hour of responseTimestamp
  canEditResponse(feedback: Feedback): boolean {
    if (!feedback.adminResponse || feedback.adminResponseEdited || !feedback.responseTimestamp) return false;
    const now = Date.now();
    return (now - feedback.responseTimestamp) <= 60 * 60 * 1000;
  }

  applyFilters(): void {
    this.filteredFeedback = this.feedbackList.filter(feedback => {
      // Apply status filter
      if (this.statusFilter !== 'all' && feedback.status !== this.statusFilter) {
        return false;
      }
      
      // Apply rating filter
      if (this.ratingFilter !== 'all') {
        const rating = parseInt(this.ratingFilter);
        if (Math.floor(feedback.rating) !== rating) {
          return false;
        }
      }
      
      // Apply search query
      if (this.searchQuery) {
        const searchLower = this.searchQuery.toLowerCase();
        if (!feedback.customerName.toLowerCase().includes(searchLower) && 
            !feedback.carModel.toLowerCase().includes(searchLower) &&
            !feedback.content.toLowerCase().includes(searchLower)) {
          return false;
        }
      }
      
      return true;
    });
    // Reset to first page on filter change
    this.currentPage = 1;
  }

  openResponseModal(feedback: Feedback): void {
    this.selectedFeedback = feedback;
    this.responseText = feedback.adminResponse || '';
    this.showResponseModal = true;
  }

  submitResponse(): void {
    if (!this.selectedFeedback) return;
    const now = new Date();
    const nowMs = now.getTime();
    let updatedFeedback: Feedback = { ...this.selectedFeedback };

    // If this is the first response
    if (!updatedFeedback.adminResponse) {
      updatedFeedback.status = 'responded';
      updatedFeedback.adminResponse = this.responseText;
      updatedFeedback.responseDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      updatedFeedback.responseTimestamp = nowMs;
      updatedFeedback.adminResponseEdited = false;
      updatedFeedback.adminResponseEditLog = undefined;
    } else if (!updatedFeedback.adminResponseEdited && updatedFeedback.responseTimestamp && (nowMs - updatedFeedback.responseTimestamp) <= 60 * 60 * 1000) {
      // If editing is allowed (within 1 hour, not already edited)
      updatedFeedback.adminResponse = this.responseText;
      updatedFeedback.adminResponseEdited = true;
      updatedFeedback.adminResponseEditLog = now;
    } else {
      // Editing not allowed
      this.showResponseModal = false;
      this.selectedFeedback = null;
      this.responseText = '';
      alert('Edit window expired or already edited.');
      return;
    }

    // Find and update in the list
    const index = this.feedbackList.findIndex(f => f.id === this.selectedFeedback?.id);
    if (index !== -1) {
      this.feedbackList[index] = updatedFeedback;
    }

    // Update filtered list and stats
    this.applyFilters();
    this.calculateStats();

    // Close modal and reset
    this.showResponseModal = false;
    this.selectedFeedback = null;
    this.responseText = '';

    // In a real app, you would send this to your backend API
    console.log('Response submitted:', updatedFeedback);
    if (this.notifyCustomer) {
      console.log('Customer notified via email');
    }
  }

  markAsRead(feedbackId: number): void {
    const feedback = this.feedbackList.find(f => f.id === feedbackId);
    if (feedback && feedback.status === 'unread') {
      feedback.status = 'read';
      this.applyFilters();
      this.calculateStats();
    }
  }

  // Modal controls
  closeResponseModal(): void {
    this.showResponseModal = false;
    this.selectedFeedback = null;
    this.responseText = '';
  }

  toggleSettingsModal(): void {
    this.showSettingsModal = !this.showSettingsModal;
  }

  toggleLogoutModal(): void {
    this.showLogoutModal = !this.showLogoutModal;
  }

  prevPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) this.currentPage = page;
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }

getStars(rating: number) {
  const fullStars = Array(Math.floor(rating)).fill(0);
  const emptyStars = Array(5 - Math.ceil(rating)).fill(0);
  return { full: fullStars, empty: emptyStars };
}
}