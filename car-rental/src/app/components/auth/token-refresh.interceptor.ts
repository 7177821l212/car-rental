import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export const tokenRefreshInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  let isRefreshing = false;
  let refreshTokenSubject = new BehaviorSubject<any>(null);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && authService.isAdmin()) {
        return handle401Error(request, next, authService, isRefreshing, refreshTokenSubject);
      }
      return throwError(() => error);
    })
  );
};

function handle401Error(
  request: any, 
  next: any, 
  authService: AuthService, 
  isRefreshing: boolean, 
  refreshTokenSubject: BehaviorSubject<any>
): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshToken().pipe(
      switchMap((token: any) => {
        isRefreshing = false;
        refreshTokenSubject.next(token);
        return next(addToken(request, token));
      }),
      catchError((err) => {
        isRefreshing = false;
        authService.logout();
        return throwError(() => err);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter(token => token != null),
      take(1),
      switchMap(token => next(addToken(request, token)))
    );
  }
}

function addToken(request: any, token: string): any {
  return request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
} 