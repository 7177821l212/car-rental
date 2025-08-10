import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ContentService, ContentSection } from '../../services/content.service';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css'],
  imports: [CommonModule],
  standalone: true
})
export class AboutComponent implements OnInit {
  aboutContent: ContentSection | null = null;
  loading: boolean = true;
  error: string = '';

  constructor(private contentService: ContentService) {}

  ngOnInit() {
    this.loadAboutContent();
  }

  loadAboutContent() {
    this.loading = true;
    this.error = '';

    this.contentService.getAboutUsContent().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.aboutContent = response.data as ContentSection;
        } else {
          this.error = 'Failed to load About Us content';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading About Us content:', error);
        this.error = 'Failed to load About Us content from database';
        this.loading = false;
      }
    });
  }
} 