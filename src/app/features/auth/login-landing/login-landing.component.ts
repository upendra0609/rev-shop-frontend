import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-landing',
  templateUrl: './login-landing.component.html',
  styleUrls: ['./login-landing.component.css']
})
export class LoginLandingComponent {
  constructor(private router: Router) {}

  loginAsSeller(): void {
    this.router.navigate(['/auth/login-seller']);
  }

  loginAsCustomer(): void {
    this.router.navigate(['/auth/login-customer']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }
}
