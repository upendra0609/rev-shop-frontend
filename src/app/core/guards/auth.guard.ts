import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../models/user.model';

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
  ): boolean {
    console.log('[GUARD] AuthGuard checking access to:', state.url);
    
    // Check if token exists in localStorage (more reliable than BehaviorSubject)
    if (this.authService.isLoggedIn()) {
      console.log('[GUARD] Token found - checking user data...');
      // Additionally verify user data exists
      let user = this.authService.getCurrentUser();
      
      // If user is not in BehaviorSubject, try to load from localStorage
      if (!user) {
        console.log('[GUARD] User not in BehaviorSubject, checking localStorage...');
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          try {
            user = JSON.parse(storedUser) as User;
            console.log('[GUARD] Loaded user from localStorage:', user.email, user.role);
            // Re-populate the BehaviorSubject
            this.authService.setCurrentUser(user);
          } catch (e) {
            console.error('[GUARD] Error parsing stored user:', e);
          }
        } else {
          console.warn('[GUARD] No stored user in localStorage');
        }
      }

      if (user) {
        console.log('[GUARD] AuthGuard - Access GRANTED for user:', user.email);
        return true;
      }
    }

    // Not logged in, redirect to login landing page
    console.log('[GUARD] AuthGuard - Access DENIED, redirecting to login landing page');
    this.router.navigate(['/auth/login-landing'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
