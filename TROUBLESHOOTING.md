# RevShop Frontend - Troubleshooting Guide

## Known Issues & Solutions

### Issue 1: Redirected to Login After Button Click

**Symptoms:**

- Login successful, but clicking buttons redirects to login page
- Page refresh loses authentication
- Guards not recognizing authenticated user

**Causes:**

- User data not properly saved in localStorage
- Token not being sent in HTTP requests
- Backend API returning 401 errors
- localStorage being cleared unexpectedly

**Solutions:**

1. **Verify localStorage is saving correctly:**

   ```javascript
   // Open browser console (F12) and check:
   localStorage.getItem("token"); // Should show JWT token
   localStorage.getItem("currentUser"); // Should show user object

   // Should output:
   // "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   // {"userId":123,"name":"Test","email":"test@example.com","role":"SELLER",...}
   ```

2. **Check if AuthService is loading user on init:**

   ```javascript
   // In browser console:
   // This should log the user object if stored
   ```

3. **Verify AuthInterceptor is adding token:**
   - Open DevTools → Network tab
   - Click a button that makes an API call
   - Check request headers for: `Authorization: Bearer {token}`
   - If missing, interceptor isn't working

4. **Check ErrorInterceptor behavior:**
   - If you see 401 responses, ErrorInterceptor is clearing auth
   - Check backend is accepting the token correctly
   - Verify token format is correct

5. **Enable Debug Mode:**
   Add this to your app component:
   ```typescript
   ngOnInit(): void {
     this.authService.currentUser$.subscribe(user => {
       console.log('Current user updated:', user);
       this.currentUser = user;
       this.isLoggedIn = !!user;
     });

     // Debug log
     console.log('Initial token:', this.authService.getToken());
     console.log('Initial user:', this.authService.getCurrentUser());
   }
   ```

### Issue 2: Need Separate Seller/Customer Login Pages

**Status:** ✅ FIXED

**What was done:**

- Created `LoginLandingComponent` (`/auth/login`) with role selection buttons
- Created `SellerLoginComponent` (`/auth/login-seller`) for seller login
- Created `CustomerLoginComponent` (`/auth/login-customer`) for customer login
- Each validates that the returned role matches the expected role

**How to use:**

1. Go to `http://localhost:4200/auth/login`
2. Click "Login as Seller" or "Login as Customer"
3. Enter appropriate credentials
4. Each page validates role after login

### Issue 3: Guards Not Working

**Symptoms:**

- Can access protected routes without logging in
- Role mismatches not being caught

**Debug Steps:**

1. **Check guard logs:**
   - AuthGuard logs: "Auth Guard: User not authenticated..."
   - RoleGuard logs: "Role Guard: User role '...' does not match..."

2. **Verify guards are applied:**
   In `app.routes.ts`, routes should have:

   ```typescript
   canActivate: [AuthGuard, RoleGuard],
   data: { role: 'SELLER' or 'CUSTOMER' }
   ```

3. **Test directly:**
   - Without login: Try `/seller/dashboard` → Should redirect to login
   - As customer: Try `/seller/dashboard` → Should redirect to customer dashboard
   - As seller: Try `/customer/dashboard` → Should redirect to seller dashboard

### Issue 4: Page Refresh Loses Session

**Symptoms:**

- Work successfully logged in
- Refresh page → Redirected to login

**Root Cause:**

- localStorage not being read on app initialization
- User data not properly loaded

**Solution:**

1. **Check AuthService initialization:**

   ```typescript
   constructor(private http: HttpClient) {
     this.loadCurrentUser();  // This should be called
   }
   ```

2. **Verify localStorage before login:**

   ```javascript
   // Clear old data
   localStorage.clear();
   localStorage.setItem("token", "test");
   // Refresh page
   // Check if localStorage still has the value
   ```

3. **Check for localStorage quota issues:**
   ```javascript
   try {
     localStorage.setItem("test", "value");
     localStorage.removeItem("test");
     console.log("localStorage is working");
   } catch (e) {
     console.error("localStorage is full or unavailable:", e);
   }
   ```

### Issue 5: API Connection Errors

**Symptoms:**

- 500 Internal Server Error
- Connection refused errors
- CORS errors

**Solutions:**

1. **Verify backend is running:**

   ```bash
   # Check if backend is accessible
   curl http://localhost:8080/api/health

   # Should return 200 OK
   ```

2. **Check API URL in environment:**

   ```typescript
   // In src/environments/environment.ts
   export const environment = {
     production: false,
     apiUrl: "http://localhost:8080/api", // Verify this is correct
   };
   ```

3. **Check CORS configuration:**
   - Backend should allow requests from `http://localhost:4200`
   - Should allow Authorization header
   - Should allow credentials if using cookies

4. **Verify API response format:**
   Expected login response:
   ```json
   {
     "success": true,
     "message": "Login successful",
     "data": {
       "token": "jwt-token-here",
       "userId": 123,
       "email": "user@example.com",
       "role": "SELLER" or "CUSTOMER"
     },
     "timestamp": "2026-02-28T10:30:00Z"
   }
   ```

### Issue 6: TokenNotFound or Missing JWT

**Symptoms:**

- 401 Unauthorized on protected endpoints
- Headers not including Authorization

**Solution:**

1. **Verify token is being stored:**

   ```javascript
   // After login
   localStorage.getItem("token");
   // Should not be null
   ```

2. **Check AuthInterceptor is added to app config:**

   ```typescript
   // In app.config.ts
   { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
   ```

3. **Verify token format:**
   - Should be JWT format: `xxxxx.yyyyy.zzzzz`
   - Contains 3 parts separated by dots

## Step-by-Step Testing Checklist

### Pre-Testing

- [ ] Backend API is running on `http://localhost:8080`
- [ ] Frontend dev server running on `http://localhost:4200`
- [ ] Browser DevTools open (F12)
- [ ] Console tab visible for logs

### Test 1: Seller Registration & Login

- [ ] Go to `/auth/register`
- [ ] Select "Seller" role
- [ ] Fill in form and register
- [ ] Verify redirects to `/seller/dashboard`
- [ ] Check localStorage has token and currentUser
- [ ] Refresh page - should stay on dashboard
- [ ] Click logout - should redirect to `/auth/login`

### Test 2: Customer Login

- [ ] Go to `/auth/login`
- [ ] Click "Login as Customer"
- [ ] Enter customer credentials
- [ ] Verify redirects to `/customer/dashboard`
- [ ] Check localStorage has correct role
- [ ] Refresh page - should stay on dashboard

### Test 3: Route Protection

- [ ] Clear localStorage: `localStorage.clear()` in console
- [ ] Try to access `/seller/dashboard`
- [ ] Should redirect to login
- [ ] Try to access `/customer/dashboard`
- [ ] Should redirect to login
- [ ] Try to access `/products`
- [ ] Should redirect to login

### Test 4: Role Mismatch

- [ ] Log in as SELLER
- [ ] Try to access `/customer/dashboard`
- [ ] Should redirect to `/seller/dashboard`
- [ ] Logout
- [ ] Log in as CUSTOMER
- [ ] Try to access `/seller/dashboard`
- [ ] Should redirect to `/customer/dashboard`

### Test 5: API Calls

- [ ] Open Network tab in DevTools
- [ ] Make any API call (login, register, fetch data)
- [ ] Verify Authorization header is present
- [ ] Header should be: `Authorization: Bearer {token}`

## Debug Commands

Run these in browser console to debug:

```javascript
// Check auth state
const authService = ng.probe(document.querySelector("app-root"))
  .componentInstance.authService;
console.log("Token:", authService.getToken());
console.log("Current User:", authService.getCurrentUser());
console.log("Is Logged In:", authService.isLoggedIn());

// Force load user from localStorage
authService.loadCurrentUser ? authService["loadCurrentUser"]() : null;

// Clear auth (logout)
authService.clearAuth();

// Check localStorage
console.log("localStorage token:", localStorage.getItem("token"));
console.log(
  "localStorage user:",
  JSON.parse(localStorage.getItem("currentUser") || "{}"),
);

// Monitor user changes
authService.currentUser$.subscribe((user) =>
  console.log("User changed:", user),
);
```

## Getting Help

If you're still having issues:

1. **Check the browser console** for error messages
2. **Open DevTools Network tab** to see API responses
3. **Verify backend is returning correct data** format
4. **Check that token is being sent** in API headers
5. **Clear localStorage and cache** and try again
6. **Restart both backend and frontend** services

## Expected Behavior After Fixes

✅ Can see two login options (Seller/Customer)
✅ Seller login and dashboard work without redirects
✅ Customer login and dashboard work without redirects
✅ Page refresh maintains login state
✅ Route guards prevent unauthorized access
✅ Role validation prevents wrong role access
✅ Token sent in all API requests
✅ Logout clears all session data

---

**Last Updated**: February 28, 2026
