import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { QueryDetailsModalComponent } from './query-details-modal.component';

describe('QueryDetailsModalComponent', () => {
  let component: QueryDetailsModalComponent;
  let fixture: ComponentFixture<QueryDetailsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QueryDetailsModalComponent, HttpClientTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QueryDetailsModalComponent);
    component = fixture.componentInstance;
    
    // Provide a mock query to prevent TypeError
    component.query = {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      message: 'Test message',
      status: 'new',
      read: false,
      createdAt: new Date()
    };
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
