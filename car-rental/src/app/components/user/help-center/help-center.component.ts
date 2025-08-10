import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-help-center',
  imports: [CommonModule,FormsModule],
  templateUrl: './help-center.component.html',
  styleUrl: './help-center.component.css'
})
export class HelpCenterComponent {
  faqs = [
    { question: 'How do I book a car?', answer: 'Go to the car listing page and select your preferred car to book.', open: false },
    { question: 'What documents are required?', answer: 'You need a valid driving license and ID proof.', open: false },
    { question: 'How can I cancel my booking?', answer: 'Navigate to My Bookings and click on Cancel for the booking you wish to cancel.', open: false },
    { question: 'How do I contact support?', answer: 'Use the contact form below or call our helpline number.' , open: false}
  ];

  support = { email: '', message: '' };
  supportSuccess = false;

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  submitSupport() {
    this.supportSuccess = true;
    setTimeout(() => this.supportSuccess = false, 2000);
    this.support = { email: '', message: '' };
  }
}
