import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { LoginComponent } from './login/login.component';

@Injectable({ providedIn: 'root' })
export class PendingChangesGuard implements CanDeactivate<LoginComponent> {
  canDeactivate(component: LoginComponent): boolean {
    if (component.authService.isAuthenticated()) {
      return confirm('Are you sure you want to leave this page? Changes might not be saved.');
    }
    return true;
  }
}
