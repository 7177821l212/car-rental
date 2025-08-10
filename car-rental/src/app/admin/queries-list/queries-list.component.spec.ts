import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { QueriesListComponent } from './queries-list.component';

describe('QueriesListComponent', () => {
  let component: QueriesListComponent;
  let fixture: ComponentFixture<QueriesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QueriesListComponent, HttpClientTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QueriesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
