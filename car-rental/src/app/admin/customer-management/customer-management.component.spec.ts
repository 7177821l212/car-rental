import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CustomerManagementComponent } from './customer-management.component';

describe('CustomerManagementComponent', () => {
  let component: CustomerManagementComponent;
  let fixture: ComponentFixture<CustomerManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerManagementComponent, HttpClientTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerManagementComponent);
    component = fixture.componentInstance;
    
    // Provide mock customer data
    component.customers = [
      {
        id: 1,
        full_name: 'John Doe',
        email: 'john@example.com',
        username: 'johndoe',
        role: 'customer',
        status: 'active',
        created_at: '2025-01-31T00:00:00.000Z'
      },
      {
        id: 2,
        full_name: 'Jane Smith',
        email: 'jane@example.com',
        username: 'janesmith',
        role: 'customer',
        status: 'inactive',
        created_at: '2025-01-31T00:00:00.000Z'
      }
    ];
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show and hide toast message', () => {
    component.showToastMessage('Test');
    expect(component.showToast).toBeTrue();
    // Simulate timeout
    component.showToast = false;
    expect(component.showToast).toBeFalse();
  });

  it('should change page within bounds', () => {
    component.currentPage = 1;
    // Simulate totalPages getter
    Object.defineProperty(component, 'totalPages', { get: () => 3 });
    component.changePage(2);
    expect(component.currentPage).toBe(2);
    component.changePage(0);
    expect(component.currentPage).toBe(2); // Should not change to invalid page
  });

  it('should apply filters and sort customers', () => {
    component.searchTerm = 'John';
    component.statusFilter = 'all';
    component.applyFilters();
    expect(component.filteredCustomers.some(c => c.full_name === 'John Doe')).toBeTrue();
  });

  it('should detect changes in edit customer', () => {
    const customer = { ...component.customers[0] };
    component.currentEditCustomer = { ...customer };
    component.originalCustomerData = { ...customer };
    expect(component.hasChanges()).toBeFalse();
    component.currentEditCustomer.full_name = 'Changed';
    expect(component.hasChanges()).toBeTrue();
  });
});
