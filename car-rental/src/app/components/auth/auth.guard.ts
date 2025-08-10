
import { Injectable } from '@angular/core';
import { 
  CanActivate, 
  ActivatedRouteSnapshot, 
  RouterStateSnapshot, 
  Router,
  UrlTree 
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

canActivate(
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
  
  // Check authentication first
  // Forcefully clear any invalid or empty session before checking
  const isAuth = this.authService.isAuthenticated();
  if (!isAuth) {
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('currentUser');
    // Use router to redirect to login (do not call logout to avoid double navigation)
    return this.router.createUrlTree(['/login']);
  }

  // Check role if required
  const requiredRole = route.data['role'] as 'admin' | 'user' | undefined;
  if (requiredRole && !this.authService.isAdmin()) {
    return this.router.parseUrl('/home');
  }

  return true;
}
}
