// (Removed duplicate class and misplaced imports. All chatbot drag logic is now inside the main HomeComponent class below.)
import { Router } from '@angular/router';
import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { HeaderComponent } from '../shared/header/header.component';
import { FooterComponent } from '../shared/footer/footer.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotComponent } from 'src/app/chatbot/chatbot.component';
import { QueryService } from '../../admin/queries-list/services/query.service';
import { SearchFormService, SearchFormData } from '../../services/search-form.service';


@Component({
  selector: 'app-home',
   standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [HeaderComponent,FooterComponent,CommonModule,FormsModule,ChatbotComponent]
})
export class HomeComponent implements OnInit, OnDestroy {
  startDrag(event: MouseEvent): void {
    this.isDraggingChatbot = true;
    this.dragOffset.x = event.clientX - (this.chatbotPosition.left || 0);
    this.dragOffset.y = event.clientY - (this.chatbotPosition.top !== null ? this.chatbotPosition.top : 0);
    event.preventDefault();
  }

  startTouchDrag(event: TouchEvent): void {
    if (event.touches.length !== 1) return;
    this.isDraggingChatbot = true;
    const touch = event.touches[0];
    this.dragOffset.x = touch.clientX - (this.chatbotPosition.left || 0);
    this.dragOffset.y = touch.clientY - (this.chatbotPosition.top !== null ? this.chatbotPosition.top : 0);
    event.preventDefault();
  }

  onDrag(event: MouseEvent): void {
    if (!this.isDraggingChatbot) return;
    this.setChatbotPosition(event.clientX, event.clientY);
    event.preventDefault();
  }

  onTouchDrag(event: TouchEvent): void {
    if (!this.isDraggingChatbot || event.touches.length !== 1) return;
    const touch = event.touches[0];
    this.setChatbotPosition(touch.clientX, touch.clientY);
    event.preventDefault();
  }

  setChatbotPosition(clientX: number, clientY: number): void {
    this.chatbotPosition.left = clientX - this.dragOffset.x;
    this.chatbotPosition.top = clientY - this.dragOffset.y;
    this.chatbotPosition.bottom = null;
    this.chatbotPosition.right = null;
    sessionStorage.setItem('chatbotPosition', JSON.stringify({ left: this.chatbotPosition.left, top: this.chatbotPosition.top }));
  }

  stopDrag(): void {
    if (this.isDraggingChatbot) {
      this.isDraggingChatbot = false;
    }
  }

  ngAfterViewInit(): void {
    // Mouse/touch events for drag
    window.addEventListener('mousemove', this.onDrag.bind(this));
    window.addEventListener('mouseup', this.stopDrag.bind(this));
    window.addEventListener('touchmove', this.onTouchDrag.bind(this), { passive: false });
    window.addEventListener('touchend', this.stopDrag.bind(this));
    // Restore chatbot position from sessionStorage if available
    if (typeof window !== 'undefined' && 'sessionStorage' in window) {
      const saved = window.sessionStorage.getItem('chatbotPosition');
      if (saved) {
        const pos = JSON.parse(saved);
        this.chatbotPosition = { ...this.chatbotPosition, ...pos };
      }
    }
  }
  // Chatbot drag state
  public chatbotPosition: { left: number; top: number | null; bottom: string | null; right: number | null } = {
    left: 16,
    top: null,
    bottom: '16px',
    right: null
  };
  private isDraggingChatbot: boolean = false;
  private dragOffset: { x: number; y: number } = { x: 0, y: 0 };
  todayString = '';
  maxBookingDate = '';
  showSuccessToast = false;
  isSubmitting = false;
  wordCount = 0;
  private toastTimeout?: number;
  isSearching = false;
  showSearchSuccessToast = false;

  // Form data model
  formData = {
    name: '',
    email: '',
    phone: '',
    message: '',
    website: '' // honeypot field
  };

  // Search form model
  searchForm = {
    location: 'Coimbatore',
    dropCity: '',
    startDate: '',
    endDate: ''
  };

  namePlaceholder = 'Enter your name';
  emailPlaceholder = 'your@email.com';
  phonePlaceholder = '9876543210';
  showNameRequiredError = false;

  showBackToTop = false;
  currentTestimonialIndex = 0;
  currentCarouselIndex = 0;
  private testimonialInterval: any;
  private carouselInterval: any;

  public heroData: any = {};
  public aboutData: any = {};
  public howItWorksData: any = {};
  public testimonialsData: any = {};
  public contactData: any = {};

  public footerData: any = {};

  constructor(private router: Router, private queryService: QueryService, private searchFormService: SearchFormService) {}

  goToCarListing() {
    // Only allow navigation if search form is valid
    if (!this.isSearchFormValid) return;
    this.isSearching = true;
    const formData: SearchFormData = {
      pickup_city: this.searchForm.location,
      drop_city: this.searchForm.dropCity,
      pickup_date: this.searchForm.startDate,
      drop_date: this.searchForm.endDate
    };
    this.searchFormService.submitSearchForm(formData).subscribe({
      next: (res) => {
        this.isSearching = false;
        this.showSearchSuccessToast = true;
        setTimeout(() => {
          this.showSearchSuccessToast = false;
          localStorage.setItem('carSearch', JSON.stringify({
            location: this.searchForm.location,
            dropCity: this.searchForm.dropCity,
            startDate: this.searchForm.startDate,
            endDate: this.searchForm.endDate
          }));
          this.router.navigate(['/car-listing']);
        }, 3000); // Show toast for 3 seconds
      },
      error: (err) => {
        this.isSearching = false;
        // Optionally handle error (show toast, etc.)
        this.router.navigate(['/car-listing']);
      }
    });
  }

  /**
   * Navigates to the car-listing page (for floating action button)
   */
  goToCarListingButton(): void {
    this.router.navigate(['/car-listing']);
  }

  // Search form validation
  get isSearchFormValid(): boolean {
    return (
      !!this.searchForm.location.trim() &&
      !!this.searchForm.startDate &&
      !!this.searchForm.endDate &&
      this.isDateRangeValid
    );
  }

  get isDateRangeValid(): boolean {
    if (!this.searchForm.startDate || !this.searchForm.endDate) return true; // Don't show error if not both selected
    const start = new Date(this.searchForm.startDate);
    const end = new Date(this.searchForm.endDate);
    return start < end;
  }

  get isStartDateValid(): boolean {
    if (!this.searchForm.startDate) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(this.searchForm.startDate);
    return start >= today;
  }

  get isEndDateValid(): boolean {
    if (!this.searchForm.endDate || !this.searchForm.startDate) return true;
    const start = new Date(this.searchForm.startDate);
    const end = new Date(this.searchForm.endDate);
    return end > start;
  }

  onSubmit(): void {
    // Only proceed if form is valid
    if (!this.isFormValid) {
      return;
    }

    // Honeypot check: if website field is filled, treat as bot and do not submit
    if (this.formData.website && this.formData.website.trim() !== '') {
      this.isSubmitting = false;
      this.showSuccessToast = true;
      this.toastTimeout = window.setTimeout(() => {
        this.showSuccessToast = false;
      }, 4000);
      this.resetForm();
      this.namePlaceholder = 'Enter your name';
      this.emailPlaceholder = 'your@email.com';
      this.phonePlaceholder = '9876543210';
      return;
    }

    this.isSubmitting = true;
    this.queryService.createQuery({
      name: this.formData.name,
      email: this.formData.email,
      phone: this.formData.phone,
      message: this.formData.message
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showSuccessToast = true;
        this.toastTimeout = window.setTimeout(() => {
          this.showSuccessToast = false;
        }, 4000);
        this.resetForm();
        this.namePlaceholder = 'Enter your name';
        this.emailPlaceholder = 'your@email.com';
        this.phonePlaceholder = '9876543210';
      },
      error: () => {
        this.isSubmitting = false;
        // Optionally show error toast here
      }
    });
  }

  dismissToast(): void {
    this.showSuccessToast = false;
    
    // Clear the auto-hide timeout if user manually dismisses
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

    onPhoneInput(event: any): void {
    const input = event.target.value;
    // Remove any non-numeric characters
    const numericOnly = input.replace(/[^0-9]/g, '');
    // Limit to 10 digits
    this.formData.phone = numericOnly.slice(0, 10);
  }

  updateWordCount(): void {
    this.wordCount = this.formData.message.length;
  }

    // Validation getters
  get nameInvalid(): boolean {
    return this.formData.name.length > 0 && this.formData.name.length < 2;
  }

  get emailInvalid(): boolean {
    if (this.formData.email.length === 0) return false;
    // More robust email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return !emailRegex.test(this.formData.email);
  }

  get phoneInvalid(): boolean {
    if (this.formData.phone.length === 0) return false;
    const phoneRegex = /^[0-9]{10}$/;
    return !phoneRegex.test(this.formData.phone);
  }

  get messageInvalid(): boolean {
    return this.formData.message.length > 0 && this.formData.message.length < 10;
  }

    get isFormValid(): boolean {
    return (
      this.formData.name.length >= 2 &&
      this.formData.email.length > 0 && !this.emailInvalid &&
      this.formData.phone.length === 10 && !this.phoneInvalid &&
      this.formData.message.length >= 10 && this.formData.message.length <= 500
    );
  }


  private resetForm(): void {
    // Reset form data
    this.formData = {
      name: '',
      email: '',
      phone: '',
      message: '',
      website: ''
    };
    
    // Reset word count
    this.wordCount = 0;
  }


  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.showBackToTop = window.pageYOffset > 300;
  }

  ngOnInit() {
    this.todayString = this.getTodayString();
    this.maxBookingDate = this.getMaxBookingDate(7); // 7 days from today
    this.loadDynamicContent();
    this.startCarousel();
    this.startTestimonialCarousel();
    this.setupReadMoreButton();
    this.setupCarouselNavigation();
    // Listen for localStorage changes from other tabs/windows
    window.addEventListener('storage', this.handleStorageChange.bind(this));
    // Restore chatbot position if available (for SSR safety)
    if (typeof window !== 'undefined' && 'sessionStorage' in window) {
      const saved = window.sessionStorage.getItem('chatbotPosition');
      if (saved) {
        const pos = JSON.parse(saved);
        this['chatbotPosition'] = { ...this['chatbotPosition'], ...pos };
      } else {
        // Default position: bottom left of contact image
        this['chatbotPosition'] = {
          left: 16,
          top: null,
          bottom: '16px',
          right: null
        };
      }
    }
  }

  getTodayString(): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  getMaxBookingDate(days: number): string {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + days);
    const yyyy = maxDate.getFullYear();
    const mm = String(maxDate.getMonth() + 1).padStart(2, '0');
    const dd = String(maxDate.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  handleStorageChange(event: StorageEvent) {
    if (event.key === 'websiteContent') {
      this.loadDynamicContent();
    }
  }

  ngOnDestroy() {
    if (this.testimonialInterval) {
      clearInterval(this.testimonialInterval);
    }
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }

        if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  

  // Main Carousel Functions
  startCarousel() {
    this.carouselInterval = setInterval(() => {
      this.nextCarouselSlide();
    }, 6000); // Change slide every 6 seconds
  }

  nextCarouselSlide() {
    const slides = document.querySelectorAll('.carousel-slide');
    this.currentCarouselIndex = (this.currentCarouselIndex + 1) % slides.length;
    this.updateCarouselPosition();
    this.updateCarouselIndicators();
  }

  prevCarouselSlide() {
    const slides = document.querySelectorAll('.carousel-slide');
    this.currentCarouselIndex = (this.currentCarouselIndex - 1 + slides.length) % slides.length;
    this.updateCarouselPosition();
    this.updateCarouselIndicators();
  }

  goToCarouselSlide(index: number) {
    this.currentCarouselIndex = index;
    this.updateCarouselPosition();
    this.updateCarouselIndicators();
    this.resetCarouselInterval();
  }

  updateCarouselPosition() {
    const slider = document.querySelector('.carousel-slides');
    if (slider) {
      slider.setAttribute('style', `transform: translateX(-${this.currentCarouselIndex * 100}%)`);
    }
  }

  updateCarouselIndicators() {
    const indicators = document.querySelectorAll('.carousel-indicator');
    indicators.forEach((indicator, index) => {
      if (index === this.currentCarouselIndex) {
        indicator.classList.add('bg-white');
        indicator.classList.remove('bg-white/50');
      } else {
        indicator.classList.add('bg-white/50');
        indicator.classList.remove('bg-white');
      }
    });
  }

  resetCarouselInterval() {
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
    this.startCarousel();
  }

  setupCarouselNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const indicators = document.querySelectorAll('.carousel-indicator');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.prevCarouselSlide();
        this.resetCarouselInterval();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.nextCarouselSlide();
        this.resetCarouselInterval();
      });
    }

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        this.goToCarouselSlide(index);
      });
    });
  }

  // Testimonial Carousel Functions (existing)
  startTestimonialCarousel() {
    this.testimonialInterval = setInterval(() => {
      this.nextTestimonial();
    }, 5000);
  }

  nextTestimonial() {
    const slides = document.querySelectorAll('#testimonial-slides > div');
    this.currentTestimonialIndex = (this.currentTestimonialIndex + 1) % slides.length;
    this.updateTestimonialPosition();
    this.updateIndicators();
  }

  updateTestimonialPosition() {
    const slider = document.getElementById('testimonial-slides');
    if (slider) {
      slider.style.transform = `translateX(-${this.currentTestimonialIndex * 100}%)`;
    }
  }

  updateIndicators() {
    const indicators = document.querySelectorAll('.testimonial-indicator');
    indicators.forEach((indicator, index) => {
      if (index === this.currentTestimonialIndex) {
        indicator.classList.add('bg-primary', 'w-8', 'rounded-lg');
        indicator.classList.remove('bg-gray-200', 'w-3', 'rounded-full');
      } else {
        indicator.classList.add('bg-gray-200', 'w-3', 'rounded-full');
        indicator.classList.remove('bg-primary', 'w-8', 'rounded-lg');
      }
    });
  }

  setupReadMoreButton() {
    const readMoreBtn = document.getElementById('read-more-btn');
    const aboutMore = document.getElementById('about-more');

    if (readMoreBtn && aboutMore) {
      readMoreBtn.addEventListener('click', () => {
        aboutMore.classList.toggle('hidden');
        readMoreBtn.innerHTML = aboutMore.classList.contains('hidden') ? 
          'Read More <i class="fas fa-chevron-down ml-2 text-base"></i>' : 
          'Read Less <i class="fas fa-chevron-up ml-2 text-base"></i>';
      });
    }
  }

  clearPlaceholder(field: string) {
    if (field === 'name') this.namePlaceholder = '';
    if (field === 'email') this.emailPlaceholder = '';
    if (field === 'phone') this.phonePlaceholder = '';
  }
  restorePlaceholder(field: string) {
    if (field === 'name' && !this.formData.name) this.namePlaceholder = 'Enter your name';
    if (field === 'email' && !this.formData.email) this.emailPlaceholder = 'your@email.com';
    if (field === 'phone' && !this.formData.phone) this.phonePlaceholder = '9876543210';
  }
  enforceNameFirst(event: FocusEvent) {
    if (!this.formData.name || this.formData.name.length < 2) {
      this.showNameRequiredError = true;
      event.preventDefault();
      setTimeout(() => this.showNameRequiredError = false, 2000);
      (document.getElementById('nameInput') as HTMLInputElement)?.focus();
    }
  }
  validateNameTab(event: any) {
    // Accept both KeyboardEvent and Event for template compatibility
    if (!this.formData.name || this.formData.name.length < 2) {
      if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
      this.showNameRequiredError = true;
      setTimeout(() => this.showNameRequiredError = false, 2000);
    }
  }
  allowOnlyNumbers(event: KeyboardEvent) {
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }
  blockNonNumericPaste(event: ClipboardEvent) {
    const paste = (event.clipboardData || (window as any)['clipboardData'])?.getData('text');
    if (!/^[0-9]*$/.test(paste)) {
      event.preventDefault();
    }
  }

  loadDynamicContent(): void {
    const content = localStorage.getItem('websiteContent');
    if (content) {
      const parsed = JSON.parse(content);
      this.heroData = parsed.hero || {};
      this.aboutData = parsed.about || {};
      this.howItWorksData = parsed.howItWorks || {};
      this.testimonialsData = parsed.testimonials || {};
      this.contactData = parsed.contact || {};
      this.footerData = parsed.footer || {};
    }
  }
}