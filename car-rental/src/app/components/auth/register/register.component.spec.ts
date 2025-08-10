import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { AuthService } from '../auth.service';

import { RegisterComponent } from './register.component';

class MockAuthService {
  register(data: any) {
    return of({ message: 'User registered successfully' });
  }
}

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent, HttpClientTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: { params: of({}), queryParams: of({}) } },
        { provide: AuthService, useClass: MockAuthService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an initial empty registration form', () => {
    expect(component.registerForm).toBeDefined();
    expect(component.registerForm.valid).toBeFalse();
    expect(component.registerForm.value.full_name).toBe('');
    expect(component.registerForm.value.user_name).toBe('');
    expect(component.registerForm.value.email).toBe('');
    expect(component.registerForm.value.phone_no).toBe('');
    expect(component.registerForm.value.password).toBe('');
    expect(component.registerForm.value.confirm_password).toBe('');
    expect(component.registerForm.value.gender).toBe('');
    expect(component.registerForm.value.website).toBe('');
  });

  it('should require all fields for form to be valid', () => {
    component.registerForm.setValue({
      full_name: '',
      user_name: '',
      email: '',
      phone_no: '',
      password: '',
      confirm_password: '',
      gender: '',
      website: ''
    });
    expect(component.registerForm.valid).toBeFalse();
    component.registerForm.controls['full_name'].setValue('Test User');
    component.registerForm.controls['user_name'].setValue('TestUser1!');
    component.registerForm.controls['email'].setValue('test@example.com');
    component.registerForm.controls['phone_no'].setValue('1234567890');
    component.registerForm.controls['password'].setValue('Password1!');
    component.registerForm.controls['confirm_password'].setValue('Password1!');
    component.registerForm.controls['gender'].setValue('male');
    component.registerForm.controls['website'].setValue('');
    expect(component.registerForm.valid).toBeTrue();
  });

  it('should not allow mismatched passwords', () => {
    component.registerForm.controls['password'].setValue('Password1!');
    component.registerForm.controls['confirm_password'].setValue('Password2!');
    component.registerForm.controls['full_name'].setValue('Test User');
    component.registerForm.controls['user_name'].setValue('TestUser1!');
    component.registerForm.controls['email'].setValue('test@example.com');
    component.registerForm.controls['phone_no'].setValue('1234567890');
    component.registerForm.controls['gender'].setValue('male');
    component.registerForm.controls['website'].setValue('');
    // The form should be invalid due to password mismatch
    expect(component.registerForm.valid).toBeFalse();
    expect(component.registerForm.errors).toEqual(jasmine.objectContaining({ mismatch: true }));
  });

  it('should show error if registration fails', () => {
    spyOn(authService, 'register').and.returnValue(throwError(() => new Error('Registration failed')));
    component.registerForm.setValue({
      full_name: 'Test User',
      user_name: 'TestUser1!',
      email: 'test@example.com',
      phone_no: '1234567890',
      password: 'Password1!',
      confirm_password: 'Password1!',
      gender: 'male',
      website: ''
    });
    component.onSubmit();
    expect(component.errorMessage).toBe('Registration failed. Please try again.');
  });

  it('should submit valid form, call auth service, reset form, and navigate', (done) => {
    const navigateSpy = spyOn((component as any).router, 'navigate');
    spyOn(authService, 'register').and.returnValue(of({ message: 'User registered successfully' }));
    
    component.registerForm.setValue({
      full_name: 'Test User',
      user_name: 'TestUser1!',
      email: 'test@example.com',
      phone_no: '1234567890',
      password: 'Password1!',
      confirm_password: 'Password1!',
      gender: 'male',
      website: ''
    });
    
    component.onSubmit();
    
    // Wait for the async operation and 2-second delay
    setTimeout(() => {
      expect(navigateSpy).toHaveBeenCalledWith(['/login']);
      // After form reset, values should be null
      expect(component.registerForm.value.full_name).toBeNull();
      expect(component.registerForm.value.user_name).toBeNull();
      expect(component.registerForm.value.email).toBeNull();
      expect(component.registerForm.value.phone_no).toBeNull();
      expect(component.registerForm.value.password).toBeNull();
      expect(component.registerForm.value.confirm_password).toBeNull();
      expect(component.registerForm.value.gender).toBeNull();
      expect(component.registerForm.value.website).toBeNull();
      done();
    }, 2100); // Wait slightly longer than the 2-second delay
  });
});
