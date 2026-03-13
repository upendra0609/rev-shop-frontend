import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/user.model';

@Component({
  selector: 'app-customer-login',
  templateUrl: './customer-login.component.html',
  styleUrls: ['./customer-login.component.css']
})
export class CustomerLoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      console.log('[CUSTOMER LOGIN] Form invalid');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginRequest: LoginRequest = this.loginForm.value;
    console.log('[CUSTOMER LOGIN] Submitting login request for:', loginRequest.email);
    this.authService.login(loginRequest).subscribe({
      next: (response) => {
        console.log('[CUSTOMER LOGIN] Login response received:', response);
        if (response.success && response.data) {
          console.log('[CUSTOMER LOGIN] Login successful, user role:', response.data.role);
          if (response.data.role === 'CUSTOMER') {
            console.log('[CUSTOMER LOGIN] User is customer, navigating to customer dashboard');
            this.router.navigate(['/customer/dashboard']);
          } else {
            console.warn('[CUSTOMER LOGIN] User is', response.data.role, 'not CUSTOMER');
            this.errorMessage = 'This account is not a customer account. Please use the seller login.';
          }
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('[CUSTOMER LOGIN] Login failed:', error);
        this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        this.isLoading = false;
      }
    });
  }

  navigateBack(): void {
    this.router.navigate(['/auth/login']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }
}
