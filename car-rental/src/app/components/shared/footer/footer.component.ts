import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [CommonModule,FormsModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  constructor(private router: Router) {}

  showBackToTop = false;
  showSearchModal = false;

  goToCarListingButton(): void {
    this.showSearchModal = true;
  }

  openSearchModal(): void {
    this.showSearchModal = true;
  }

  closeSearchModal(): void {
    this.showSearchModal = false;
  }

  // Navigation methods for different sections
  navigateToHome(): void {
    this.router.navigate(['/']);
    setTimeout(() => {
      this.scrollToSection('home');
    }, 100);
  }

  navigateToAbout(): void {
    this.router.navigate(['/']);
    setTimeout(() => {
      this.scrollToSection('about');
    }, 100);
  }

  navigateToHowItWorks(): void {
    this.router.navigate(['/']);
    setTimeout(() => {
      this.scrollToSection('how-it-works');
    }, 100);
  }

  navigateToTestimonials(): void {
    this.router.navigate(['/']);
    setTimeout(() => {
      this.scrollToSection('testimonials');
    }, 100);
  }

  navigateToContact(): void {
    this.router.navigate(['/']);
    setTimeout(() => {
      this.scrollToSection('contact');
    }, 100);
  }

  // Helper method to scroll to specific section
  private scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    this.showBackToTop = (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop) > 200;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
