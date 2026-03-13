import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { LoginRequest, RegisterRequest, LoginResponse, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl + '/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCurrentUser();
  }

  register(request: RegisterRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.apiUrl}/register`, request)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setCurrentUser({
              userId: response.data.userId,
              name: request.name,
              email: response.data.email,
              role: response.data.role,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        })
      );
  }

  registerSeller(name: string, email: string, password: string): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.apiUrl}/register/seller`, {
      name, email, password
    })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setCurrentUser({
              userId: response.data.userId,
              name,
              email: response.data.email,
              role: response.data.role,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        })
      );
  }

  login(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    console.log('[AUTH] Login attempt with email:', request.email);
    return this.http.post<ApiResponse<LoginResponse>>(`${this.apiUrl}/login`, request)
      .pipe(
        tap(response => {
          console.log('[AUTH] Login response received:', response);
          if (response.success && response.data) {
            console.log('[AUTH] Login successful, setting token and user...');
            this.setToken(response.data.token);
            this.setCurrentUser({
              userId: response.data.userId,
              name: response.data.name || response.data.email.split('@')[0],
              email: response.data.email,
              role: response.data.role,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
            console.log('[AUTH] User role:', response.data.role, 'Email:', response.data.email, 'Name:', response.data.name);
          } else {
            console.error('[AUTH] Login response was not successful:', response.message);
          }
        })
      );
  }

  logout(): Observable<ApiResponse<null>> {
    console.log('[AUTH] Logout initiated...');
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/logout`, {})
      .pipe(
        tap(() => {
          console.log('[AUTH] Logout API call successful');
          this.clearAuth();
        }),
        // Handle errors gracefully - clear auth anyway (stateless JWT)
        catchError(error => {
          console.debug('[AUTH] Logout API error (may be stateless JWT session):', error.status, error);
          console.log('[AUTH] Clearing auth client-side despite API error...');
          this.clearAuth();
          return of(null as any);
        })
      );
  }

  setToken(token: string): void {
    console.log('[AUTH] Setting token in localStorage');
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    const token = localStorage.getItem('token');
    if (token) {
      console.log('[AUTH] ✓ Token found in localStorage (first 20 chars):', token.substring(0, 20) + '...');
    } else {
      console.log('[AUTH] ✗ No token in localStorage - user may not be logged in');
    }
    return token;
  }

  isLoggedIn(): boolean {
    const logged = !!this.getToken();
    console.log('[AUTH] isLoggedIn check:', logged);
    return logged;
  }

  setCurrentUser(user: User): void {
    console.log('[AUTH] Setting current user in localStorage and BehaviorSubject:', user.email, user.role);
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  getCurrentUser(): User | null {
    const user = this.currentUserSubject.value;
    console.log('[AUTH] getCurrentUser from BehaviorSubject:', user ? user.email + ' (' + user.role + ')' : 'null');
    return user;
  }

  getUserRole(): string | null {
    const user = this.currentUserSubject.value;
    return user ? user.role : null;
  }

  private loadCurrentUser(): void {
    console.log('[AUTH] ▶ loadCurrentUser() called on service init...');
    try {
      const user = localStorage.getItem('currentUser');
      const token = localStorage.getItem('token');
      console.log('[AUTH] ✓ LocalStorage check: user=', !!user, 'token=', !!token);
      
      if (user) {
        const parsedUser = JSON.parse(user);
        console.log('[AUTH] ✓ Loaded user from storage:', parsedUser.email, parsedUser.role);
        this.currentUserSubject.next(parsedUser);
      } else {
        console.log('[AUTH] ✗ No user found in localStorage');
      }
    } catch (error) {
      console.error('[AUTH] ✗ Error parsing user from localStorage:', error);
      this.clearAuth();
    }
  }

  clearAuth(): void {
    console.log('[AUTH] clearAuth() - Removing token and user from localStorage and BehaviorSubject');
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }
}
