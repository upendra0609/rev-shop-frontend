import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/user.model';

@Component({
  selector: 'app-seller-login',
  templateUrl: './seller-login.component.html',
  styleUrls: ['./seller-login.component.css']
})
export class SellerLoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      console.log('[SELLER LOGIN] Form invalid');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginRequest: LoginRequest = this.loginForm.value;
    console.log('[SELLER LOGIN] Submitting login request for:', loginRequest.email);
    this.authService.login(loginRequest).subscribe({
      next: (response) => {
        console.log('[SELLER LOGIN] Login response received:', response);
        if (response.success && response.data) {
          console.log('[SELLER LOGIN] Login successful, user role:', response.data.role);
          if (response.data.role === 'SELLER') {
            console.log('[SELLER LOGIN] User is seller, navigating to seller dashboard');
            this.router.navigate(['/seller/dashboard']);
          } else {
            console.warn('[SELLER LOGIN] User is', response.data.role, 'not SELLER');
            this.errorMessage = 'This account is not a seller account. Please use the customer login.';
          }
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('[SELLER LOGIN] Login failed:', error);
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
