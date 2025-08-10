import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ManageBookingComponent } from './manage-booking.component';
import { BookingService } from '../../services/booking.service';
import { CarService } from '../../services/car.service';
import { UserService } from '../../services/user.service';
import { ToastService } from '../shared/services/toast.service';

describe('ManageBookingComponent', () => {
  let component: ManageBookingComponent;
  let fixture: ComponentFixture<ManageBookingComponent>;
  let bookingService: jasmine.SpyObj<BookingService>;
  let carService: jasmine.SpyObj<CarService>;
  let userService: jasmine.SpyObj<UserService>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    const bookingServiceSpy = jasmine.createSpyObj('BookingService', ['getAllBookings', 'getBookingById', 'updateBookingStatus', 'deleteBooking', 'getBookingStats']);
    const carServiceSpy = jasmine.createSpyObj('CarService', ['getCars', 'getCarById']);
    const userServiceSpy = jasmine.createSpyObj('UserService', ['getCustomers', 'getUserById']);
    const toastServiceSpy = jasmine.createSpyObj('ToastService', ['show', 'hide'], {
      toastState$: { subscribe: () => ({ unsubscribe: () => {} }) }
    });

    await TestBed.configureTestingModule({
      imports: [
        ManageBookingComponent,
        HttpClientTestingModule,
        FormsModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: BookingService, useValue: bookingServiceSpy },
        { provide: CarService, useValue: carServiceSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageBookingComponent);
    component = fixture.componentInstance;
    bookingService = TestBed.inject(BookingService) as jasmine.SpyObj<BookingService>;
    carService = TestBed.inject(CarService) as jasmine.SpyObj<CarService>;
    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


});
