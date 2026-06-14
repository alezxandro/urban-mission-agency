import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { API_BASE_URL } from './api.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  let newReq = req;
  if (req.url.startsWith(API_BASE_URL)) {
    newReq = req.clone({
      withCredentials: true,
    });
  }

  return next(newReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.clearAuth();
        const path = router.url.split('?')[0];
        const isPublicRoute = path === '' || path === '/' || path === '/login' || path === '/register';
        const skipRedirect =
          req.url.includes('/users/me') ||
          req.url.includes('/auth/logout') ||
          isPublicRoute;
        if (!skipRedirect) {
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
