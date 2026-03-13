import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService, private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    console.error('[ERROR INTERCEPTOR] ▶ Outgoing request intercepted');
    console.error('[ERROR INTERCEPTOR] ▶ Method:', request.method);
    console.error('[ERROR INTERCEPTOR] ▶ URL:', request.url);
    console.error('[ERROR INTERCEPTOR] ▶ All request headers:', request.headers.keys());
    
    const authHeader = request.headers.get('Authorization');
    console.error('[ERROR INTERCEPTOR] ▶ Authorization header present?', !!authHeader);
    if (authHeader) {
      console.error('[ERROR INTERCEPTOR] ▶ Authorization header value:', authHeader);
      console.error('[ERROR INTERCEPTOR] ▶ Auth header length:', authHeader.length);
    } else {
      console.error('[ERROR INTERCEPTOR] ▶ ⚠️  NO AUTHORIZATION HEADER IN REQUEST!');
    }
    
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('');
        console.error('[ERROR INTERCEPTOR] ✗✗✗ HTTP ERROR RESPONSE ✗✗✗');
        console.error('[ERROR INTERCEPTOR] Status:', error.status);
        console.error('[ERROR INTERCEPTOR] Status Text:', error.statusText);
        console.error('[ERROR INTERCEPTOR] URL:', error.url);
        console.error('[ERROR INTERCEPTOR] Response Body:', error.error);
        
        console.error('');
        console.error('[ERROR INTERCEPTOR] REQUEST DETAILS:');
        console.error('[ERROR INTERCEPTOR]   Method:', request.method);
        console.error('[ERROR INTERCEPTOR]   URL:', request.url);
        console.error('[ERROR INTERCEPTOR]   Authorization header sent:', request.headers.get('Authorization'));
        console.error('');
        
        // Only redirect to login on 401 (Unauthorized) for non-auth routes
        if (error.status === 401) {
          // Check if this is NOT a login/register request
          const isAuthRequest = request.url.includes('/auth/login') ||
                               request.url.includes('/auth/register');
          
          if (!isAuthRequest) {
            // Token is expired or invalid
            console.warn('[ERROR INTERCEPTOR] 401 Unauthorized - clearing auth and redirecting to login');
            this.authService.clearAuth();
            this.router.navigate(['/auth/login']);
          } else {
            console.log('[ERROR INTERCEPTOR] 401 on auth endpoint - not redirecting (expected for bad credentials)');
          }
        }

        // Log other errors for debugging
        if (error.status === 403) {
          console.error('[ERROR INTERCEPTOR] ✗ 403 Access Forbidden');
          console.error('[ERROR INTERCEPTOR]   Check backend authorization/permissions');
        }

        return throwError(() => error);
      })
    );
  }
}
