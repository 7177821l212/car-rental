import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { PayementPageComponent } from './payement-page.component';

describe('PayementPageComponent', () => {
  let component: PayementPageComponent;
  let fixture: ComponentFixture<PayementPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayementPageComponent, HttpClientTestingModule, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayementPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
