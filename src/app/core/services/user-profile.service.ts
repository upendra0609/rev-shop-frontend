import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: string;
  addresses?: Address[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber: string;
  addressType: string;
  default?: boolean;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  private profile$ = new BehaviorSubject<UserProfile | null>(null);
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(private api: ApiService, private authService: AuthService) {}

  getUserProfile(): Observable<UserProfile> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[PROFILE SERVICE] No user found');
      return new Observable();
    }

    console.log('[PROFILE SERVICE] Fetching user profile for userId:', user.userId);
    this.loading$.next(true);
    return this.api.getBuyerProfile(user.userId).pipe(
      tap(response => {
        console.log('[PROFILE SERVICE] User profile received:', response.data);
        if (response.success && response.data) {
          this.profile$.next(response.data);
        }
        this.loading$.next(false);
      }),
      map(response => response.data as UserProfile)
    );
  }

  updateProfile(profileData: Partial<UserProfile>): Observable<UserProfile> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[PROFILE SERVICE] No user found for update');
      return new Observable();
    }

    console.log('[PROFILE SERVICE] Updating user profile for userId:', user.userId);
    this.loading$.next(true);
    return this.api.updateBuyerProfile(user.userId, profileData).pipe(
      tap(response => {
        console.log('[PROFILE SERVICE] User profile updated:', response.data);
        if (response.success && response.data) {
          this.profile$.next(response.data);
        }
        this.loading$.next(false);
      }),
      map(response => response.data as UserProfile)
    );
  }

  getProfile$ = (): Observable<UserProfile | null> => this.profile$.asObservable();
  getLoading$ = (): Observable<boolean> => this.loading$.asObservable();
}
