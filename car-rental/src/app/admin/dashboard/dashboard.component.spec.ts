import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { DashboardComponent } from './dashboard.component';
import { CarService } from '../../services/car.service';
import { UserService } from '../../services/user.service';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../components/auth/auth.service';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let carService: jasmine.SpyObj<CarService>;
  let userService: jasmine.SpyObj<UserService>;
  let bookingService: jasmine.SpyObj<BookingService>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    const carServiceSpy = jasmine.createSpyObj('CarService', ['getCarCount']);
    const userServiceSpy = jasmine.createSpyObj('UserService', ['getUserCount']);
    const bookingServiceSpy = jasmine.createSpyObj('BookingService', ['getRecentBookings']);
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['logout']);

    await TestBed.configureTestingModule({
      imports: [
        DashboardComponent, 
        CommonModule, 
        HttpClientTestingModule,
        FormsModule,
        RouterTestingModule
      ],
      providers: [
        { provide: CarService, useValue: carServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: BookingService, useValue: bookingServiceSpy },
        { provide: AuthService, useValue: authServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    carService = TestBed.inject(CarService) as jasmine.SpyObj<CarService>;
    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    bookingService = TestBed.inject(BookingService) as jasmine.SpyObj<BookingService>;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


}); 