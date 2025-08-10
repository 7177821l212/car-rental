import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { User } from 'src/app/models/user.model';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']  
})
export class ProfileComponent implements OnInit {
  userProfile: User | null = null;
  isEditing = false;
  editForm: any = {};
  isLoading = false;
  message = '';
  messageType = '';
  showConfirmDialog = false;
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  showToast = false;
  toastMessage = '';
  toastType = 'success';

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUserProfile();
  }

  loadUserProfile() {
    this.isLoading = true;
    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.userProfile = profile;
        this.editForm = { ...profile };
        // Ensure gender is properly initialized
        if (!this.editForm.gender) {
          this.editForm.gender = '';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.showToastMessage('Error loading profile', 'error');
        this.isLoading = false;
      }
    });
  }

  startEditing() {
    this.isEditing = true;
    this.editForm = { ...this.userProfile };
    // Remove payment_method from edit form
    delete this.editForm.payment_method;
    this.selectedFile = null;
    this.previewUrl = null;
  }

  cancelEditing() {
    this.isEditing = false;
    this.editForm = { ...this.userProfile };
    this.selectedFile = null;
    this.previewUrl = null;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.showToastMessage('Please select a valid image file', 'error');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.showToastMessage('Image size should be less than 5MB', 'error');
        return;
      }

      this.selectedFile = file;
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeProfilePicture() {
    this.selectedFile = null;
    this.previewUrl = null;
    this.editForm.profile_picture = null;
    this.showToastMessage('Profile picture removed', 'success');
  }

  showSaveConfirmation() {
    this.showConfirmDialog = true;
  }

  cancelSave() {
    this.showConfirmDialog = false;
  }

  confirmSave() {
    this.showConfirmDialog = false;
    this.saveProfile();
  }

  saveProfile() {
    if (!this.editForm) return;

    this.isLoading = true;
    
    // Handle file upload if a new image is selected
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('profile_picture', this.selectedFile);
      
      // First upload the image
      this.userService.uploadProfilePicture(formData).subscribe({
        next: (response: any) => {
          console.log('Profile picture upload response:', response);
          this.editForm.profile_picture = response.profile_picture;
          this.updateProfileData();
        },
        error: (error: any) => {
          console.error('Error uploading profile picture:', error);
          let errorMessage = 'Error uploading profile picture';
          
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          this.showToastMessage(errorMessage, 'error');
          
          // Ask user if they want to continue without the profile picture
          if (confirm('Profile picture upload failed. Do you want to save other profile changes without the new picture?')) {
            this.selectedFile = null;
            this.previewUrl = null;
            this.updateProfileData();
          } else {
            this.isLoading = false;
          }
        }
      });
    } else {
      this.updateProfileData();
    }
  }

  private updateProfileData() {
    // Remove payment_method from the form data
    const { payment_method, ...profileData } = this.editForm;
    
    this.userService.updateProfile(profileData).subscribe({
      next: (response: any) => {
        const updatedProfile = response.user || response;
        this.userProfile = updatedProfile;
        this.isEditing = false;
        this.selectedFile = null;
        this.previewUrl = null;
        this.showToastMessage('Profile updated successfully!', 'success');
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        this.showToastMessage('Error updating profile', 'error');
        this.isLoading = false;
      }
    });
  }

  private showToastMessage(message: string, type: 'success' | 'error') {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  // Legacy message method for backward compatibility
  private showMessage(message: string, type: 'success' | 'error') {
    this.showToastMessage(message, type);
  }

  activeTab(): string {
    return 'profile';
  }

  // Handle profile image error
  onProfileImageError(event: any) {
    // Fallback to a data URL for a simple avatar icon
    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NS45NTQzIDMxLjQ1NDMgNTQuNSA0NSA1NEg1NUM2OC41NDU3IDU0LjUgODAgNjUuOTU0MyA4MCA4MFY4NUgyMFY4MFoiIGZpbGw9IiM5QjlCQTAiLz4KPC9zdmc+';
  }
}
