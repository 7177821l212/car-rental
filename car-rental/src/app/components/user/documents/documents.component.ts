import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-documents',
  imports: [CommonModule, FormsModule],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.css'
})
export class DocumentsComponent implements OnInit {
  aadhaarNumber = '';
  aadhaarFile: File | null = null;
  aadhaarFileName = '';
  aadhaarFileError = '';

  dlNumber = '';
  dlFile: File | null = null;
  dlFileName = '';
  dlFileError = '';

  submitSuccess = false;
  submitError = '';
  isLoading = false;
  
  // Authentication status
  isLoggedIn = false;
  hasToken = false;
  userId: number | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.checkAuthenticationStatus();
  }

  checkAuthenticationStatus() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.isLoggedIn = !!currentUser.email;
    this.hasToken = !!currentUser.token;
    this.userId = currentUser.id || null;
    
    console.log('🔍 Authentication Status Check:');
    console.log('Is logged in:', this.isLoggedIn);
    console.log('Has token:', this.hasToken);
    console.log('User ID:', this.userId);
    console.log('Current user object:', currentUser);
  }

  onFileChange(event: any, type: 'aadhaar' | 'dl') {
    const file: File = event.target.files[0];
    const allowedTypes = ['application/pdf']; // Only PDF allowed
    const maxSize = 5 * 1024 * 1024; // 5MB for PDFs
    
    if (!file) return;
    
    if (!allowedTypes.includes(file.type)) {
      if (type === 'aadhaar') {
        this.aadhaarFileError = 'Invalid file type. Only PDF files allowed.';
        this.aadhaarFile = null;
        this.aadhaarFileName = '';
      } else {
        this.dlFileError = 'Invalid file type. Only PDF files allowed.';
        this.dlFile = null;
        this.dlFileName = '';
      }
      return;
    }
    
    if (file.size > maxSize) {
      if (type === 'aadhaar') {
        this.aadhaarFileError = 'File too large. Max 5MB allowed.';
        this.aadhaarFile = null;
        this.aadhaarFileName = '';
      } else {
        this.dlFileError = 'File too large. Max 5MB allowed.';
        this.dlFile = null;
        this.dlFileName = '';
      }
      return;
    }
    
    if (type === 'aadhaar') {
      this.aadhaarFile = file;
      this.aadhaarFileName = file.name;
      this.aadhaarFileError = '';
    } else {
      this.dlFile = file;
      this.dlFileName = file.name;
      this.dlFileError = '';
    }
  }

  async onSubmit() {
    this.submitSuccess = false;
    this.submitError = '';
    this.isLoading = true;

    // Debug: Check authentication status
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log('🔍 Authentication Debug:');
    console.log('Current user from localStorage:', currentUser);
    console.log('Token exists:', !!currentUser.token);
    console.log('Token length:', currentUser.token ? currentUser.token.length : 0);
    
    if (!currentUser.token) {
      this.submitError = 'You are not logged in. Please log in first.';
      this.isLoading = false;
      return;
    }

    // Basic validation
    if (!this.aadhaarNumber.match(/^\d{12}$/)) {
      this.submitError = 'Enter a valid 12-digit Aadhaar number.';
      this.isLoading = false;
      return;
    }
    if (!this.aadhaarFile) {
      this.submitError = 'Please upload your Aadhaar PDF file.';
      this.isLoading = false;
      return;
    }
    if (!this.dlNumber) {
      this.submitError = 'Enter your Driving License number.';
      this.isLoading = false;
      return;
    }
    if (!this.dlFile) {
      this.submitError = 'Please upload your Driving License PDF file.';
      this.isLoading = false;
      return;
    }

    try {
      // Convert files to base64
      const aadhaarBase64 = await this.fileToBase64(this.aadhaarFile);
      const dlBase64 = await this.fileToBase64(this.dlFile);

      // Prepare data for backend
      const documentData = {
        aadhaarNumber: this.aadhaarNumber,
        aadhaarFile: aadhaarBase64,
        aadhaarFileName: this.aadhaarFileName,
        drivingLicenseNo: this.dlNumber,
        dlFile: dlBase64,
        dlFileName: this.dlFileName
      };

      console.log('📤 Sending document data to backend...');
      console.log('Request URL:', `${environment.apiUrl}/users/documents`);
      console.log('Request headers will be set by AuthInterceptor');

      // Send to backend
      this.http.post(`${environment.apiUrl}/users/documents`, documentData).subscribe({
        next: (response: any) => {
          console.log('Documents uploaded successfully:', response);
          this.submitSuccess = true;
          this.submitError = '';
          this.isLoading = false;
          
          // Reset form after successful upload
          setTimeout(() => {
            this.resetForm();
            this.submitSuccess = false;
          }, 3000);
        },
        error: (error) => {
          console.error('Error uploading documents:', error);
          this.submitError = error.error?.message || 'Error uploading documents. Please try again.';
          this.isLoading = false;
        }
      });

    } catch (error) {
      console.error('Error processing files:', error);
      this.submitError = 'Error processing files. Please try again.';
      this.isLoading = false;
    }
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data:application/pdf;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  }

  resetForm() {
    this.aadhaarNumber = '';
    this.aadhaarFile = null;
    this.aadhaarFileName = '';
    this.aadhaarFileError = '';
    this.dlNumber = '';
    this.dlFile = null;
    this.dlFileName = '';
    this.dlFileError = '';
  }
}
