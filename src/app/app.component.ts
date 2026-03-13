import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { User } from './core/models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'revshop-frontend';
  isLoggedIn = false;
  currentUser: User | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    console.log('[APP] Component initialized');
    this.authService.currentUser$.subscribe(user => {
      console.log('[APP] User observable updated:', user ? user.email + ' (' + user.role + ')' : 'null');
      this.currentUser = user;
      this.isLoggedIn = !!user;
    });
  }

  logout(): void {
    console.log('[APP] Logout button clicked');
    this.authService.logout().subscribe({
      next: () => {
        console.log('[APP] Logout successful');
        this.authService.clearAuth();
        this.isLoggedIn = false;
        this.currentUser = null;
        console.log('[APP] Redirecting to login page');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        // Even if logout API fails, clear auth client-side (stateless JWT)
        console.log('[APP] Logout API failed but clearing auth client-side:', err);
        this.authService.clearAuth();
        this.isLoggedIn = false;
        this.currentUser = null;
        console.log('[APP] Redirecting to login page after error');
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
