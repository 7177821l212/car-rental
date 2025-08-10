import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ContentService, ContentSection } from '../../services/content.service';

@Component({
  selector: 'app-content-management',
  templateUrl: './content-management.component.html',
  styleUrls: ['./content-management.component.css'],
  imports: [CommonModule, FormsModule]
})
export class ContentManagementComponent implements OnInit {
  sections = [
    { id: 'hero', name: 'Hero Banner' },
    { id: 'about', name: 'About Us' },
    { id: 'how-it-works', name: 'How It Works' },
    { id: 'testimonials', name: 'Testimonials' },
    { id: 'contact', name: 'Contact Info' },
    { id: 'footer', name: 'Footer' }
  ];

  selectedSection: string = 'hero';
  showSuccessToast: boolean = false;
  showPreview: boolean = false;
  showResetConfirm: boolean = false;
  imagePreview: string | null = null;

  // Sample content data - in a real app, this would come from a service
  contentData: any = {
    hero: {
      title: "Affordable Self-Drive Car Rentals",
      subtitle: "Experience the freedom of the road with our well-maintained fleet",
      description: "Affordable rates, flexible bookings, and exceptional service in Coimbatore.",
      buttonText: "SEARCH CARS",
      images: ['s1.jpg', 's2.jpg', 's-3.jpg']
    },
    about: {
      title: "About Us",
      subtitle: "Trusted self-drive car rental service in Coimbatore since 2012",
      description: "Car Rento started in 2020 with a vision to provide affordable and reliable self-drive car rental services in Coimbatore. Named after Gogularamanaa, a Web Developer, we've grown to become one of the premier car rental companies in the region.",
      extendedDescription: "We prioritize your safety and comfort, offering a diverse fleet of well-maintained vehicles to suit every need and budget. Whether you need a compact car for city driving or a spacious SUV for family trips, we've got you covered.",
      stats: [
        { value: "500+", label: "Happy Customers" },
        { value: "50+", label: "Vehicles" },
        { value: "10+", label: "Years Experience" }
      ]
    },
    howItWorks: {
      title: "How It Works",
      subtitle: "Rent a car in just 4 simple steps",
      steps: [
        { 
          title: "1. Choose Your Car", 
          description: "Select from our wide range of vehicles",
          icon: "fa-id-card"
        },
        { 
          title: "2. Get Verified", 
          description: "Complete quick verification to rent a car",
          icon: "fa-car"
        },
        { 
          title: "3. Pick Up & Drive", 
          description: "Collect your car and enjoy the journey",
          icon: "fa-map-marker-alt"
        },
        { 
          title: "4. Return", 
          description: "Drop off the car when you're done",
          icon: "fa-hand-holding-heart"
        }
      ]
    },
    testimonials: {
      title: "Customer Testimonials",
      subtitle: "What our customers say about their experience",
      testimonials: [
        {
          car: "Maruti 800",
          author: "Ramanaa",
          rating: 5,
          content: "The car offers a smooth and reliable ride with good fuel efficiency. The interior is well-designed, and the controls are user-friendly. Performance is reliable, making it a great choice for daily use.",
          image: "maruti.jpeg"
        },
        {
          car: "Honda City",
          author: "Gogul",
          rating: 4.5,
          content: "Excellent comfort with outstanding performance. The spacious interior and smooth handling make every journey enjoyable. Highly recommended for both city driving and long trips.",
          image: "honda.jpeg"
        }
      ]
    },
    contact: {
      title: "Contact Us",
      subtitle: "Have questions? Get in touch with our team",
      image: "contactus.jpg"
    },
    footer: {
      copyright: "© 2024 Car Rento. All rights reserved.",
      links: [
        { text: "Home", url: "/" },
        { text: "About", url: "/about" },
        { text: "Cars", url: "/cars" },
        { text: "Contact", url: "/contact" }
      ]
    }
  };

  editedContent: any = {};
  loading: boolean = false;
  error: string = '';

  constructor(private contentService: ContentService) {
    // Fallback to localStorage if API fails
    const storedContent = localStorage.getItem('websiteContent');
    if (storedContent) {
      this.contentData = JSON.parse(storedContent);
    }
    this.resetEditedContent();
  }

  ngOnInit() {
    this.loadContentFromDatabase();
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  loadContentFromDatabase() {
    this.loading = true;
    this.error = '';
    
    this.contentService.getAllContent().subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.data)) {
          // Convert array of content sections to object format
          const contentArray = response.data as ContentSection[];
          this.contentData = {};
          
          contentArray.forEach(section => {
            this.contentData[section.section] = {
              title: section.title,
              subtitle: section.subtitle,
              description: section.description,
              extendedDescription: section.extendedDescription,
              buttonText: section.buttonText,
              images: section.images,
              stats: section.stats,
              steps: section.steps,
              testimonials: section.testimonials,
              links: section.links,
              copyright: section.copyright
            };
          });
          
          // Save to localStorage as backup
          localStorage.setItem('websiteContent', JSON.stringify(this.contentData));
          this.resetEditedContent();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading content from database:', error);
        this.error = 'Failed to load content from database. Using local storage.';
        this.loading = false;
        // Continue with localStorage data
      }
    });
  }

  onSectionChange() {
    this.resetEditedContent();
    this.showPreview = false;
    this.imagePreview = null;
  }

  resetEditedContent() {
    this.editedContent = JSON.parse(JSON.stringify(this.contentData[this.selectedSection]));
  }

  togglePreview() {
    this.showPreview = !this.showPreview;
  }

  saveChanges() {
    this.loading = true;
    this.error = '';
    
    // Prepare content for database
    const contentToSave: ContentSection = {
      section: this.selectedSection,
      title: this.editedContent.title,
      subtitle: this.editedContent.subtitle,
      description: this.editedContent.description,
      extendedDescription: this.editedContent.extendedDescription,
      buttonText: this.editedContent.buttonText,
      images: this.editedContent.images,
      stats: this.editedContent.stats,
      steps: this.editedContent.steps,
      testimonials: this.editedContent.testimonials,
      links: this.editedContent.links,
      copyright: this.editedContent.copyright
    };

    this.contentService.upsertContent(contentToSave).subscribe({
      next: (response) => {
        if (response.success) {
          // Update local data
          this.contentData[this.selectedSection] = JSON.parse(JSON.stringify(this.editedContent));
          // Save to localStorage as backup
          localStorage.setItem('websiteContent', JSON.stringify(this.contentData));
          this.showSuccessToast = true;
          setTimeout(() => this.showSuccessToast = false, 3000);
        } else {
          this.error = response.message || 'Failed to save content';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error saving content:', error);
        this.error = 'Failed to save content to database. Changes saved locally.';
        // Fallback to localStorage
        this.contentData[this.selectedSection] = JSON.parse(JSON.stringify(this.editedContent));
        localStorage.setItem('websiteContent', JSON.stringify(this.contentData));
        this.showSuccessToast = true;
        setTimeout(() => this.showSuccessToast = false, 3000);
        this.loading = false;
      }
    });
  }

  confirmReset() {
    this.showResetConfirm = true;
  }

  cancelReset() {
    this.showResetConfirm = false;
  }

  performReset() {
    this.resetEditedContent();
    this.showResetConfirm = false;
  }

  onImageUpload(event: any, fieldName: string) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        if (Array.isArray(this.editedContent[fieldName])) {
          this.editedContent[fieldName].push(file.name);
        } else {
          this.editedContent[fieldName] = file.name;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number) {
    if (Array.isArray(this.editedContent.images)) {
      this.editedContent.images.splice(index, 1);
      this.imagePreview = null;
    }
  }

  addTestimonial() {
    this.editedContent.testimonials.push({
      car: "",
      author: "",
      rating: 5,
      content: "",
      image: ""
    });
  }

  removeTestimonial(index: number) {
    this.editedContent.testimonials.splice(index, 1);
  }

  addStep() {
    this.editedContent.steps.push({
      title: "",
      description: "",
      icon: "fa-circle"
    });
  }

  removeStep(index: number) {
    this.editedContent.steps.splice(index, 1);
  }

  addLink() {
    this.editedContent.links.push({
      text: "",
      url: ""
    });
  }

  removeLink(index: number) {
    this.editedContent.links.splice(index, 1);
  }
}