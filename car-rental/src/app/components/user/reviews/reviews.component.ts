import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reviews',
  imports: [CommonModule,FormsModule],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent {
  reviews = [
    {
      carName: 'Toyota Camry',
      carImage: 'assets/images/camry.jpg',
      rating: 5,
      text: 'Great experience! The car was clean and the process was smooth.',
      date: new Date(2024, 4, 10)
    },
    {
      carName: 'Honda Civic',
      carImage: 'assets/images/civic.jpg',
      rating: 4,
      text: 'Good service, but the pickup was a bit delayed.',
      date: new Date(2024, 3, 22)
    }
  ];

  editReview(review: any) {
    alert('Edit review for ' + review.carName);
  }

  deleteReview(review: any) {
    this.reviews = this.reviews.filter(r => r !== review);
  }
}
