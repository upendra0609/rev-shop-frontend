# RevShop Frontend - Authentication & Route Guards Setup

## Overview

This document explains the authentication and routing setup for the RevShop frontend application.

## Authentication Flow

### 1. Login Process

#### Landing Page (`/auth/login`)

- Users see a choice: Login as Seller or Login as Customer
- Two buttons navigate to role-specific login pages

#### Role-Specific Login Pages

- **Seller Login** (`/auth/login-seller`): Seller-only authentication
- **Customer Login** (`/auth/login-customer`): Customer-only authentication

### 2. After Authentication

Once credentials are verified:

1. **AuthService** saves:
   - JWT token in localStorage
   - User data (userId, name, email, role) in localStorage and BehaviorSubject

2. **Router** navigates based on role:
   - SELLER → `/seller/dashboard`
   - CUSTOMER → `/customer/dashboard`

3. **AuthInterceptor** automatically:
   - Adds Authorization header with JWT token to all requests
   - Includes token in every HTTP call

## Route Protection

### AuthGuard

- **Checks**: User has a valid JWT token
- **Action**: Allows navigation if logged in, redirects to `/auth/login` if not

### RoleGuard

- **Checks**: User has the required role for the route
- **Action**:
  - Allows navigation if role matches
  - Redirects to appropriate dashboard if role doesn't match
  - Redirects to login if no user data found

### Protected Routes

```typescript
// Requires SELLER role
/seller/*

// Requires CUSTOMER role
/customer/*

// Requires authentication (any role)
/products/*
```

## localStorage

The application stores persistent data in localStorage:

```javascript
{
  // JWT token for API authentication
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

  // Current user information
  "currentUser": {
    "userId": 123,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "SELLER",
    "createdAt": "2026-02-28T...",
    "updatedAt": "2026-02-28T..."
  }
}
```

## Session Management

### On Application Start

1. AuthService constructor calls `loadCurrentUser()`
2. Loads user data from localStorage if available
3. Updates BehaviorSubject with loaded user
4. User remains logged in across page refreshes

### On Logout

1. `logout()` API call is made
2. AuthService clears `localStorage` entries
3. BehaviorSubject is set to null
4. Router navigates to `/auth/login`

### Error Handling

- **401 Unauthorized**: ErrorInterceptor clears auth and redirects to login
- **403 Forbidden**: Logged for debugging
- **Other errors**: Returned to component for handling

## HTTP Interceptors

### AuthInterceptor

```typescript
// Adds to every request:
Authorization: Bearer {token}
```

### ErrorInterceptor

```typescript
// Catches 401 responses (except on /auth routes)
// Clears authentication
// Redirects to login
```

## Components

### Auth Feature

- `LoginLandingComponent`: Role selection page
- `SellerLoginComponent`: Seller login form
- `CustomerLoginComponent`: Customer login form
- `RegisterComponent`: User registration
- `LoginComponent`: Legacy component (can be removed)

### Services

- `AuthService`: Handles login, registration, token management
- `ApiService`: Makes API calls to backend
- `StorageService`: Manages localStorage operations

## Testing the Setup

### Test Seller Login

1. Navigate to `http://localhost:4200/auth/login`
2. Click "Login as Seller"
3. Enter seller credentials
4. Should redirect to `/seller/dashboard`
5. Refresh page - should remain logged in
6. Logout - should return to `/auth/login`

### Test Customer Login

1. Navigate to `http://localhost:4200/auth/login`
2. Click "Login as Customer"
3. Enter customer credentials
4. Should redirect to `/customer/dashboard`
5. Refresh page - should remain logged in
6. Logout - should return to `/auth/login`

### Test Route Protection

1. Try to access `/seller/dashboard` without logging in → Redirects to login
2. Log in as CUSTOMER, try to access `/seller/dashboard` → Redirects to customer dashboard
3. Log in as SELLER, try to access `/customer/dashboard` → Redirects to seller dashboard

## Environment Configuration

Update the API URL in the environment files:

```typescript
// src/environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: "http://localhost:8080/api",
};

// src/environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: "https://api.revshop.com/api",
};
```

## Expected API Endpoints

The application expects the following backend API endpoints:

### Authentication

- `POST /api/auth/login` - Login endpoint
- `POST /api/auth/register` - Register endpoint
- `POST /api/auth/logout` - Logout endpoint

### Request/Response Format

**Login Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Login Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": 123,
    "email": "user@example.com",
    "role": "SELLER"
  },
  "timestamp": "2026-02-28T10:30:00Z"
}
```

## Troubleshooting

### Issue: Redirected to login after every button click

**Solution**:

- Check if user data is being saved correctly in localStorage
- Verify AuthInterceptor is adding token to requests
- Check browser console for 401 errors
- Ensure backend API is responding correctly

### Issue: User data not persisting after refresh

**Solution**:

- Check if localStorage is being used properly
- Verify JSON parsing of stored user data
- Clear localStorage and re-login

### Issue: Role mismatch errors

**Solution**:

- Verify backend is returning correct role in login response
- Check that role values are exactly "SELLER" or "CUSTOMER"
- Check RoleGuard console messages for detailed errors

## Future Enhancements

1. **Token Refresh**: Implement JWT refresh token mechanism
2. **Persistent Sessions**: Add remember-me functionality
3. **Two-Factor Authentication**: Add 2FA for enhanced security
4. **Role-based UI**: Show/hide features based on user role
5. **Session Timeout**: Auto-logout after inactivity
6. **Password Reset**: Add forgot password functionality

---

**Last Updated**: February 28, 2026
