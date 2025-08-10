import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-help-center',
  templateUrl: './help-center.component.html',
  styleUrls: ['./help-center.component.css'],
  imports: [CommonModule]
})
export class HelpCenterComponent {
  sections = [
    {
      title: 'Dashboard Overview',
      content: 'The dashboard provides a quick overview of your car rental business with key metrics and recent activity.',
      active: false
    },
    {
      title: 'Car Management',
      content: 'Manage your vehicle fleet - add new cars, update existing ones, set availability status, and track maintenance records.',
      active: false,
      subsections: [
        {
          title: 'Adding a New Car',
          content: 'To add a new car, click the "Add New" button and fill in all required fields including make, model, year, registration number, and daily rate.'
        },
        {
          title: 'Updating Car Information',
          content: 'Select a car from the list and click "Edit" to update its details. Remember to save changes before exiting.'
        },
        {
          title: 'Managing Availability',
          content: 'Set cars as available or unavailable for rental. You can also schedule maintenance periods.'
        }
      ]
    },
    {
      title: 'Customer Management',
      content: 'View and manage customer accounts, rental history, and contact information.',
      active: false,
      subsections: [
        {
          title: 'Customer Profiles',
          content: 'Each customer has a profile showing their rental history, contact details, and any special notes.'
        },
        {
          title: 'License Verification',
          content: 'Always verify driver\'s license information before approving rentals.'
        }
      ]
    },
    {
      title: 'Feedback System',
      content: 'Monitor and respond to customer feedback to improve service quality.',
      active: false,
      subsections: [
        {
          title: 'Viewing Feedback',
          content: 'All customer feedback is displayed here with ratings and comments.'
        },
        {
          title: 'Responding to Feedback',
          content: 'You can respond directly to customer feedback from this interface.'
        }
      ]
    },
    {
      title: 'Reports',
      content: 'Generate business reports to analyze performance and make data-driven decisions.',
      active: false,
      subsections: [
        {
          title: 'Rental Reports',
          content: 'Generate reports on rental frequency, revenue, and popular vehicles.'
        },
        {
          title: 'Financial Reports',
          content: 'View income statements, expense reports, and profit analysis.'
        },
        {
          title: 'Exporting Data',
          content: 'All reports can be exported to PDF, CSV, or Excel formats.'
        }
      ]
    },
    {
      title: 'Content Management',
      content: 'Update website content, promotions, and manage blog posts.',
      active: false,
      subsections: [
        {
          title: 'Website Pages',
          content: 'Edit the content of your main website pages like Home, About, and Contact.'
        },
        {
          title: 'Promotions',
          content: 'Create and manage special offers and discount campaigns.'
        },
        {
          title: 'Blog Management',
          content: 'Publish articles and news updates to engage customers.'
        }
      ]
    },
    {
      title: 'System Settings',
      content: 'Configure your admin panel preferences and system parameters.',
      active: false,
      subsections: [
        {
          title: 'User Accounts',
          content: 'Manage admin user accounts and permissions.'
        },
        {
          title: 'Notification Settings',
          content: 'Configure email and system alerts.'
        },
        {
          title: 'Payment Gateway',
          content: 'Set up and manage payment processing options.'
        }
      ]
    }
  ];

  toggleSection(index: number): void {
    this.sections[index].active = !this.sections[index].active;
  }

  ngOnInit() {
    // Remove beforeunload confirmation logic
  }

  ngOnDestroy() {
    // Remove beforeunload confirmation logic
  }
}