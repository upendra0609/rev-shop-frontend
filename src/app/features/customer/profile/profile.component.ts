import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserProfileService, UserProfile } from '../../../core/services/user-profile.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  standalone: false
})
export class ProfileComponent implements OnInit {
  profile$: Observable<UserProfile | null>;
  loading$: Observable<boolean>;
  
  isEditMode = false;
  editFormData: Partial<UserProfile> = {};
  isSaving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private profileService: UserProfileService) {
    this.profile$ = this.profileService.getProfile$();
    this.loading$ = this.profileService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[PROFILE COMPONENT] Component initialized - fetching user profile');
    this.profileService.getUserProfile().subscribe({
      next: (profile) => {
        console.log('[PROFILE COMPONENT] User profile loaded successfully:', profile);
      },
      error: (error) => {
        console.error('[PROFILE COMPONENT] Error loading profile:', error);
        this.errorMessage = 'Failed to load profile';
      }
    });
  }

  editProfile(profile: UserProfile): void {
    console.log('[PROFILE COMPONENT] Entering edit mode for profile:', profile);
    this.isEditMode = true;
    this.errorMessage = null;
    this.successMessage = null;
    
    // Copy profile data to edit form
    this.editFormData = {
      name: profile.name,
      email: profile.email,
      phone: profile.phone
    };
  }

  cancelEdit(): void {
    console.log('[PROFILE COMPONENT] Canceling edit mode');
    this.isEditMode = false;
    this.editFormData = {};
    this.errorMessage = null;
    this.successMessage = null;
  }

  saveProfile(): void {
    console.log('[PROFILE COMPONENT] Saving profile changes:', this.editFormData);
    
    // Validate required fields
    if (!this.editFormData.name || !this.editFormData.name.trim()) {
      this.errorMessage = 'Name is required';
      return;
    }

    if (!this.editFormData.email || !this.editFormData.email.trim()) {
      this.errorMessage = 'Email is required';
      return;
    }

    this.isSaving = true;
    this.errorMessage = null;
    this.successMessage = null;

    this.profileService.updateProfile(this.editFormData).subscribe({
      next: (updatedProfile) => {
        console.log('[PROFILE COMPONENT] Profile updated successfully:', updatedProfile);
        this.successMessage = 'Profile updated successfully!';
        this.isEditMode = false;
        this.editFormData = {};
        this.isSaving = false;
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          this.successMessage = null;
        }, 3000);
      },
      error: (error) => {
        console.error('[PROFILE COMPONENT] Error updating profile:', error);
        this.errorMessage = error?.error?.message || 'Failed to update profile. Please try again.';
        this.isSaving = false;
      }
    });
  }
}
