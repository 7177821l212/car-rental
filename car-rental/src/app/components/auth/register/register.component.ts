import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

declare var grecaptcha: any; // Add this at the top

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,RouterLink,FormsModule
  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  usernameAvailable: boolean | null = null;
  usernameCheckMessage: string = '';
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;
  showSuccessToast = false;
  successMessage = '';
  // Add for honeypot
  registerData: any = { website: '' };
  showRecaptcha: boolean = false;
  recaptchaToken: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      full_name: ['', Validators.required],
      user_name: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(20),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/)
      ]],
      email: ['', [Validators.required, Validators.email]],
      phone_no: [''],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/)
      ]],
      confirm_password: ['', Validators.required],
      gender: ['', Validators.required],
      website: [''] // honeypot field
    }, { validator: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    return form.get('password')?.value === form.get('confirm_password')?.value 
      ? null : { mismatch: true };
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  ngAfterViewInit() {
    // Render reCAPTCHA if needed
    if (this.showRecaptcha) {
      this.renderRecaptcha();
    }
  }

  renderRecaptcha() {
    setTimeout(() => {
      if ((window as any).grecaptcha) {
        console.log('Rendering reCAPTCHA widget...');
        (window as any).grecaptcha.render('recaptcha-container', {
          sitekey: '6LdFlYwrAAAAADIpJYQl0vVtDbp_BVarSooDx3z7',
          callback: (response: string) => {
            console.log('reCAPTCHA solved, token:', response);
            this.recaptchaToken = response;
            this.showRecaptcha = false;
            this.onSubmit();
          }
        });
      } else {
        console.log('grecaptcha not loaded yet, retrying...');
        // Try again if grecaptcha is not loaded yet
        setTimeout(() => this.renderRecaptcha(), 500);
      }
    }, 100);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    // Honeypot check: if website field is filled, require recaptcha
    if (this.registerForm.value.website && !this.recaptchaToken) {
      this.showRecaptcha = true;
      setTimeout(() => this.renderRecaptcha(), 100);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const formData = this.registerForm.value;
    // Prepare payload for backend
    const payload: any = {
      username: formData.user_name,
      password: formData.password,
      full_name: formData.full_name,
      email: formData.email,
      mobile: formData.phone_no,
      address: '', // Add address field if you have it in the form
      website: formData.website // include honeypot field in payload
    };
    if (this.recaptchaToken) {
      payload.recaptchaToken = this.recaptchaToken;
    }

    this.authService.register(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res && res.message === 'User registered successfully') {
          // Show success toast
          this.successMessage = 'Registration successful! Redirecting to login...';
          this.showSuccessToast = true;
          this.errorMessage = '';
          
          // Reset form
          this.registerForm.reset();
          this.recaptchaToken = null;
          
          // Redirect to login after 2 seconds
          setTimeout(() => {
            this.showSuccessToast = false;
            this.router.navigate(['/login']);
          }, 2000);
        } else if (res && res.recaptcha_required) {
          this.showRecaptcha = true;
        } else if (res && res.message) {
          this.errorMessage = res.message;
        } else {
          this.errorMessage = 'Registration failed. Please try again.';
        }
      },
      error: (err) => {
        this.isLoading = false;
        if (err?.error?.recaptcha_required) {
          this.showRecaptcha = true;
        }
        this.errorMessage = err?.error?.message || 'Registration failed. Please try again.';
      }
    });
  }

  checkUsernameRequirements(): void {
    const username = this.registerForm.get('user_name')?.value;
    const usernameLength = document.getElementById('username-length');
    const usernameUppercase = document.getElementById('username-uppercase');
    const usernameSpecial = document.getElementById('username-special');
    const usernameNumber = document.getElementById('username-number');

    if (!username) return;

    // Update requirement indicators
    this.updateRequirementIndicator(usernameLength, username.length >= 8 && username.length <= 20);
    this.updateRequirementIndicator(usernameUppercase, /[A-Z]/.test(username));
    this.updateRequirementIndicator(usernameSpecial, /[!@#$%^&*]/.test(username));
    this.updateRequirementIndicator(usernameNumber, /\d/.test(username));

    // Username availability check - for now, we'll assume username is available
    // In a real app, you would make an API call to check username availability
    if (username.length >= 8 && username.length <= 20) {
      // For now, assume username is available since we're using backend validation
      this.usernameAvailable = true;
      this.usernameCheckMessage = 'Username is available';
    } else {
      this.usernameAvailable = null;
      this.usernameCheckMessage = '';
    }
  }

  checkPasswordRequirements(): void {
    const password = this.registerForm.get('password')?.value;
    const length = document.getElementById('length');
    const uppercase = document.getElementById('uppercase');
    const lowercase = document.getElementById('lowercase');
    const number = document.getElementById('number');
    const special = document.getElementById('special');

    if (!password) return;

    // Update requirement indicators
    this.updateRequirementIndicator(length, password.length >= 8);
    this.updateRequirementIndicator(uppercase, /[A-Z]/.test(password));
    this.updateRequirementIndicator(lowercase, /[a-z]/.test(password));
    this.updateRequirementIndicator(number, /\d/.test(password));
    this.updateRequirementIndicator(special, /[!@#$%^&*]/.test(password));
  }

  private updateRequirementIndicator(element: HTMLElement | null, isMet: boolean): void {
    if (element) {
      element.classList.toggle('met', isMet);
      element.classList.toggle('unmet', !isMet);
    }
  }
}