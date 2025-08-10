import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { CarManagementComponent } from './car-management.component';
import { CarService } from '../../services/car.service';
import { ToastService } from '../shared/services/toast.service';

describe('CarManagementComponent', () => {
  let component: CarManagementComponent;
  let fixture: ComponentFixture<CarManagementComponent>;
  let carService: jasmine.SpyObj<CarService>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    const carServiceSpy = jasmine.createSpyObj('CarService', ['getCars', 'getCarById', 'createCar', 'updateCar', 'deleteCar']);
    const toastServiceSpy = jasmine.createSpyObj('ToastService', ['show', 'hide'], {
      toastState$: { subscribe: () => ({ unsubscribe: () => {} }) }
    });

    await TestBed.configureTestingModule({
      imports: [
        CarManagementComponent,
        HttpClientTestingModule,
        FormsModule,
        ReactiveFormsModule
      ],
      providers: [
        { provide: CarService, useValue: carServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarManagementComponent);
    component = fixture.componentInstance;
    carService = TestBed.inject(CarService) as jasmine.SpyObj<CarService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


});
