import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {
    console.log('[AUTH INTERCEPTOR] Constructor called - interceptor registered');
  }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();
    const user = this.authService.getCurrentUser();
    
    // Use console.error to ensure visibility
    console.error('[AUTH INTERCEPTOR] ▶▶▶ INTERCEPTING REQUEST ▶▶▶');
    console.error('[AUTH INTERCEPTOR] Method:', request.method);
    console.error('[AUTH INTERCEPTOR] URL:', request.url);
    console.error('[AUTH INTERCEPTOR] Token available:', !!token);
    console.error('[AUTH INTERCEPTOR] Token type:', typeof token);
    console.error('[AUTH INTERCEPTOR] Token length:', token ? token.length : 'N/A');
    console.error('[AUTH INTERCEPTOR] Current user:', user ? user.email + ' (' + user.role + ')' : 'null');
    
    if (token) {
      const authHeaderValue = `Bearer ${token}`;
      console.error('[AUTH INTERCEPTOR] ✓✓✓ SETTING AUTHORIZATION HEADER ✓✓✓');
      console.error('[AUTH INTERCEPTOR] Full value to set:', authHeaderValue);
      
      request = request.clone({
        setHeaders: {
          Authorization: authHeaderValue
        }
      });
      
      console.error('[AUTH INTERCEPTOR] ✓ Header SET in cloned request');
      console.error('[AUTH INTERCEPTOR] ✓ Verification - Auth header is now:', request.headers.get('Authorization'));
    } else {
      console.error('[AUTH INTERCEPTOR] ✗✗✗ NO TOKEN FOUND - CANNOT SET HEADER ✗✗✗');
      console.error('[AUTH INTERCEPTOR] Request will proceed WITHOUT authentication');
    }

    return next.handle(request);
  }
}
