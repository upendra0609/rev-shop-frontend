import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    console.log('[ROLE GUARD] Checking access to:', state.url);
    
    let user = this.authService.getCurrentUser();
    const expectedRole = route.data['role'] as string | undefined;
    
    console.log('[ROLE GUARD] Expected role:', expectedRole);
    console.log('[ROLE GUARD] User from BehaviorSubject:', user ? user.email + ' (' + user.role + ')' : 'null');

    // If user is null in BehaviorSubject, try to load from localStorage
    if (!user) {
      console.log('[ROLE GUARD] User null in BehaviorSubject, checking localStorage...');
      const storedUser = localStorage.getItem('currentUser');
      const token = localStorage.getItem('token');
      console.log('[ROLE GUARD] Stored user:', storedUser ? 'found' : 'not found', ', Token:', token ? 'found' : 'not found');
      
      if (storedUser && token) {
        try {
          user = JSON.parse(storedUser) as User;
          console.log('[ROLE GUARD] Loaded user from localStorage:', user.email, user.role);
          // Re-populate the BehaviorSubject
          this.authService.setCurrentUser(user);
        } catch (e) {
          console.debug('[ROLE GUARD] Error parsing stored user:', e);
        }
      }
    }

    if (!user || !localStorage.getItem('token')) {
      // No user and no token, redirect to login
      console.log('[ROLE GUARD] No user or token found, redirecting to login');
      this.router.navigate(['/auth/login']);
      return false;
    }

    // If no role is required, allow access
    if (!expectedRole) {
      console.log('[ROLE GUARD] No role required for this route - allowing access');
      return true;
    }

    // Check if user has the required role
    if (user.role === expectedRole) {
      console.log('[ROLE GUARD] User role matches required role - access GRANTED');
      return true;
    }

    // User doesn't have the required role
    console.warn(`[ROLE GUARD] User role '${user.role}' does not match required role '${expectedRole}' - access DENIED`);
    
    // Redirect to user's appropriate dashboard
    if (user.role === 'SELLER') {
      console.log('[ROLE GUARD] Redirecting to seller dashboard');
      this.router.navigate(['/seller/dashboard']);
    } else if (user.role === 'CUSTOMER') {
      console.log('[ROLE GUARD] Redirecting to customer dashboard');
      this.router.navigate(['/customer/dashboard']);
    } else {
      console.log('[ROLE GUARD] Unknown role, redirecting to login');
      this.router.navigate(['/auth/login']);
    }

    return false;
  }
}
