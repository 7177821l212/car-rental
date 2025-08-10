import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService, AddressUpdate } from '../../../services/user.service';

export interface Address {
  id: string;
  type: 'Home' | 'Work' | 'Other';
  pincode: string;
  city: string;
  state: string;
  landmark?: string;
  address: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-saved-location',
  imports: [CommonModule,FormsModule],
  templateUrl: './saved-location.component.html',
  styleUrls: ['./saved-location.component.css']
})
export class SavedLocationComponent implements OnInit {

  newAddress: Address = {
    type: 'Home',
    pincode: '',
    city: '',
    state: '',
    landmark: '',
    address: '',
    isDefault: false,
    id: ''
  };

  savedAddresses: Address[] = [];
  isLoading = false;
  message = '';
  messageType = 'success'; // 'success' | 'error'

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadSavedAddresses();
  }

  loadSavedAddresses(): void {
    const saved = localStorage.getItem('savedAddresses');
    if (saved) {
      this.savedAddresses = JSON.parse(saved);
    }
  }
  
  addAddress(): void {
    // Validate required fields
    if (!this.newAddress.type || typeof this.newAddress.type !== 'string' || this.newAddress.type.trim() === '') return;
    if (!this.newAddress.pincode || typeof this.newAddress.pincode !== 'string' || this.newAddress.pincode.trim() === '') return;
    if (!this.newAddress.city || typeof this.newAddress.city !== 'string' || this.newAddress.city.trim() === '') return;
    if (!this.newAddress.state || typeof this.newAddress.state !== 'string' || this.newAddress.state.trim() === '') return;
    if (!this.newAddress.address || typeof this.newAddress.address !== 'string' || this.newAddress.address.trim() === '') return;

    this.isLoading = true;
    this.message = '';

    // Prepare address data for backend (without full_name and mobile)
    const addressData: AddressUpdate = {
      address: this.newAddress.address,
      city: this.newAddress.city,
      state: this.newAddress.state,
      pincode: this.newAddress.pincode
    };

    // Save to backend (Users table)
    this.userService.updateAddress(addressData).subscribe({
      next: (response) => {
        console.log('Address saved to Users table:', response);
        
        // Also save to localStorage for local management
        const newAddr: Address = {
          id: 'a' + (Date.now()),
          type: this.newAddress.type as 'Home' | 'Work' | 'Other',
          pincode: this.newAddress.pincode!,
          city: this.newAddress.city!,
          state: this.newAddress.state!,
          landmark: this.newAddress.landmark || '',
          address: this.newAddress.address!,
          isDefault: !!this.newAddress.isDefault
        };

        if (newAddr.isDefault) {
          this.savedAddresses.forEach(addr => addr.isDefault = false);
        }
        this.savedAddresses.push(newAddr);
        localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));

        // Reset form
        this.resetForm();
        
        this.message = 'Address saved successfully!';
        this.messageType = 'success';
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error saving address:', error);
        this.message = 'Error saving address. Please try again.';
        this.messageType = 'error';
        this.isLoading = false;
      }
    });
  }

  resetForm(): void {
    this.newAddress = {
      type: 'Home',
      pincode: '',
      city: '',
      state: '',
      landmark: '',
      address: '',
      isDefault: false,
      id: ''
    };
  }

  deleteAddress(addressId: string): void {
    this.savedAddresses = this.savedAddresses.filter(addr => addr.id !== addressId);
    localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
  }

  setDefaultAddress(addressId: string): void {
    this.savedAddresses.forEach(addr => {
      addr.isDefault = addr.id === addressId;
    });
    localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
  }

  clearMessage(): void {
    this.message = '';
  }
}
