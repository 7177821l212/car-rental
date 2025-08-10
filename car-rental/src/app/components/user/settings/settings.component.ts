import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export class SettingsComponent {
  // Change Password State
  passwords = {
    current: '',
    new: '',
    confirm: ''
  };
  passwordSuccess = false;
  passwordError = '';

  // Notification Preferences State
  notifications = {
    booking: true,
    reminders: true,
    promotions: false,
    feedback: true
  };
  notificationSuccess = false;

  // Communication Preferences State
  communication = {
    email: true,
    sms: false,
    app: true
  };
  communicationSuccess = false;

  // Account Deletion Modal State
  showDeleteModal = false;
  acceptDelete = false;
  deleteSuccess = false;
  deleteError = '';

  // Change Password Handler
  onChangePassword() {
    this.passwordSuccess = false;
    this.passwordError = '';
    if (!this.passwords.current || !this.passwords.new || !this.passwords.confirm) {
      this.passwordError = 'All fields are required.';
      return;
    }
    if (this.passwords.new !== this.passwords.confirm) {
      this.passwordError = 'New passwords do not match.';
      return;
    }
    // Dummy success (replace with real API call)
    this.passwordSuccess = true;
    this.passwords = { current: '', new: '', confirm: '' };
    setTimeout(() => this.passwordSuccess = false, 2000);
  }

  // Notification Preferences Handler
  onSaveNotifications() {
    // Dummy save (replace with real API call)
    this.notificationSuccess = true;
    setTimeout(() => this.notificationSuccess = false, 2000);
  }

  // Communication Preferences Handler
  onSaveCommunication() {
    // Dummy save (replace with real API call)
    this.communicationSuccess = true;
    setTimeout(() => this.communicationSuccess = false, 2000);
  }

  // Account Deletion Modal Logic
  openDeleteModal() {
    this.showDeleteModal = true;
    this.acceptDelete = false;
    this.deleteSuccess = false;
    this.deleteError = '';
  }
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.acceptDelete = false;
    this.deleteSuccess = false;
    this.deleteError = '';
  }
  onDeleteAccount() {
    // Dummy delete (replace with real API call)
    if (this.acceptDelete) {
      this.deleteSuccess = true;
      this.deleteError = '';
      setTimeout(() => {
        this.showDeleteModal = false;
        // Optionally, redirect or log out user here
      }, 2000);
    } else {
      this.deleteError = 'You must accept the deletion policy.';
    }
  }
}
