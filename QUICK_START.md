# RevShop Frontend - Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- npm 9+ installed
- Angular CLI 18+ installed

## Installation & Setup

### 1. Install Dependencies

```bash
cd revshop-frontend
npm install
```

### 2. Configure Environment

Edit `src/environments/environment.ts` and set your backend API URL:

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:8080/api",
};
```

### 3. Build the Project (Verify No Errors)

```bash
ng build
```

### 4. Run Development Server

```bash
npm start
```

or

```bash
ng serve --open
```

The application will open at `http://localhost:4200`

## Default Routes

- **Root**: `http://localhost:4200` → Redirects to auth/login
- **Auth Landing**: `http://localhost:4200/auth/login` → Choose login type
- **Seller Login**: `http://localhost:4200/auth/login-seller` → Seller login form
- **Customer Login**: `http://localhost:4200/auth/login-customer` → Customer login form
- **Register**: `http://localhost:4200/auth/register` → Registration form
- **Seller Dashboard**: `http://localhost:4200/seller/dashboard` → Seller dashboard (protected)
- **Customer Dashboard**: `http://localhost:4200/customer/dashboard` → Customer dashboard (protected)

## File Structure

```
src/app/
├── core/
│   ├── services/
│   │   ├── auth.service.ts       # Authentication logic
│   │   ├── api.service.ts        # API calls
│   │   └── storage.service.ts    # localStorage helper
│   ├── models/
│   │   ├── api-response.model.ts
│   │   ├── user.model.ts
│   │   ├── product.model.ts
│   │   ├── cart.model.ts
│   │   ├── order.model.ts
│   │   └── address.model.ts
│   ├── interceptors/
│   │   ├── auth.interceptor.ts   # Adds token to requests
│   │   └── error.interceptor.ts  # Handles errors
│   └── guards/
│       ├── auth.guard.ts         # Checks if logged in
│       └── role.guard.ts         # Checks user role
├── shared/
│   ├── components/
│   │   ├── navbar/
│   │   ├── footer/
│   │   └── loading/
│   └── directives/
│       └── role.directive.ts
├── features/
│   ├── auth/
│   │   ├── login-landing/        # NEW: Role selection
│   │   ├── seller-login/         # NEW: Seller login
│   │   ├── customer-login/       # NEW: Customer login
│   │   ├── login/                # Legacy component
│   │   ├── register/
│   │   └── auth.module.ts
│   ├── customer/
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── orders/
│   │   ├── profile/
│   │   └── customer.module.ts
│   └── seller/
│       ├── dashboard/
│       ├── my-products/
│       ├── product-form/
│       ├── orders/
│       └── seller.module.ts
├── app.config.ts                 # App configuration
├── app.routes.ts                 # Routing with guards
└── app.component.ts              # Root component
```

## Key Changes Made

### 1. Separate Login Pages

- Created `LoginLandingComponent` to choose between seller/customer login
- Created `SellerLoginComponent` for seller-specific login
- Created `CustomerLoginComponent` for customer-specific login
- Both include role validation

### 2. Route Guards

- `AuthGuard`: Checks if user is authenticated
- `RoleGuard`: Checks if user has the correct role
- Both guards prevent unauthorized access

### 3. Improved AuthService

- Uses RxJS `tap()` to automatically save user data on login/register
- Better error handling
- Persistent user state via localStorage

### 4. Better Error Handling

- ErrorInterceptor now checks request URL before redirecting
- Prevents unnecessary logouts on auth requests

### 5. Persistent Sessions

- User data stored in localStorage
- Remains logged in after page refresh
- Survives browser restart

## Testing

### Manual Testing Steps

1. **Test Seller Login Flow**
   - Start app, go to login page
   - Click "Login as Seller"
   - Enter seller credentials (from your backend)
   - Should see seller dashboard
   - Refresh page - should still be logged in
   - Click logout - should return to login

2. **Test Customer Login Flow**
   - Start app, go to login page
   - Click "Login as Customer"
   - Enter customer credentials
   - Should see customer dashboard
   - Refresh page - should still be logged in

3. **Test Route Protection**
   - Try to access `/seller/dashboard` without logging in
   - Should redirect to login
   - Log in as customer, try `/seller/dashboard`
   - Should redirect to customer dashboard

4. **Test Role Validation**
   - Seller login should reject customer credentials
   - Customer login should reject seller credentials

## Build for Production

```bash
ng build --configuration production
```

Output will be in `dist/revshop-frontend/`

## Common Issues & Solutions

### Issue: npm install fails with dependency error

```bash
npm install --legacy-peer-deps
```

### Issue: Port 4200 already in use

```bash
ng serve --port 4300
```

### Issue: ng command not found

```bash
npm install -g @angular/cli
```

### Issue: Cannot find module errors

```bash
npm install
npm cache clean --force
npm install
```

## Debugging

### Enable Debug Logs

Check browser console (F12) for detailed logs from guards and interceptors.

### Check localStorage

Open DevTools → Application → Local Storage to see stored data:

- `token`: JWT token
- `currentUser`: User information

### Network Requests

Open DevTools → Network tab to see API calls and verify token is being sent.

## Next Steps

1. Implement the remaining customer features (products, cart, orders)
2. Implement seller features (manage products, view orders)
3. Add proper error messages and notifications
4. Add loading states and spinners
5. Implement password reset functionality
6. Add email verification
7. Deploy to production environment

---

**For detailed authentication setup, see [AUTH_SETUP.md](./AUTH_SETUP.md)**
