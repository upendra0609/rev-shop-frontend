# RevShop Frontend

A complete Angular 18+ e-commerce frontend application for RevShop backend API.

## Project Overview

RevShop is a two-tier e-commerce platform with support for both **CUSTOMER** and **SELLER** roles. Customers can browse and purchase products, while sellers can manage their product listings and view orders.

## Features

### Customer Features

- ✅ User Registration (Customer role)
- ✅ User Login
- ✅ Browse all products
- ✅ Add/Remove items from cart
- ✅ View shopping cart
- ✅ Place orders
- ✅ View order history
- ✅ Manage delivery addresses
- ✅ View and edit profile

### Seller Features

- ✅ User Registration (Seller role)
- ✅ User Login
- ✅ Create new products
- ✅ Edit existing products
- ✅ Delete products
- ✅ View their product listings
- ✅ View orders from customers
- ✅ Browse all products

## Project Structure

```
revshop-frontend/
├── src/
│   ├── app/
│   │   ├── core/                    # Core functionality
│   │   │   ├── services/           # Application services
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── api.service.ts
│   │   │   │   └── storage.service.ts
│   │   │   ├── models/             # Data models
│   │   │   │   ├── api-response.model.ts
│   │   │   │   ├── user.model.ts
│   │   │   │   ├── product.model.ts
│   │   │   │   ├── cart.model.ts
│   │   │   │   ├── order.model.ts
│   │   │   │   └── address.model.ts
│   │   │   └── interceptors/       # HTTP interceptors
│   │   │       ├── auth.interceptor.ts
│   │   │       └── error.interceptor.ts
│   │   ├── shared/                 # Shared components and directives
│   │   │   ├── components/
│   │   │   │   ├── navbar/
│   │   │   │   ├── footer/
│   │   │   │   └── loading/
│   │   │   └── directives/
│   │   │       └── role.directive.ts
│   │   ├── features/               # Feature modules
│   │   │   ├── auth/              # Authentication feature
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── auth.module.ts
│   │   │   ├── customer/          # Customer feature
│   │   │   │   ├── dashboard/
│   │   │   │   ├── products/
│   │   │   │   ├── cart/
│   │   │   │   ├── orders/
│   │   │   │   ├── profile/
│   │   │   │   └── customer.module.ts
│   │   │   ├── seller/            # Seller feature
│   │   │   │   ├── dashboard/
│   │   │   │   ├── my-products/
│   │   │   │   ├── product-form/
│   │   │   │   ├── orders/
│   │   │   │   └── seller.module.ts
│   │   │   └── products/          # Products browsing feature
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   ├── styles/
│   │   └── global.css
│   ├── assets/
│   ├── main.ts
│   ├── index.html
│   └── styles.css
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── package.json
└── README.md
```

## Prerequisites

- Node.js 18+
- npm (Node Package Manager)
- Angular CLI 18+
- TypeScript 5.2+

## Installation

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd revshop-frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure API endpoint** (if needed):
   Edit `src/environments/environment.ts` and set your backend API URL:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: "http://your-api-url:8080/api",
   };
   ```

## Running the Application

### Development Server

Start the development server:

```bash
npm start
```

or

```bash
ng serve --open
```

The application will open in your browser at `http://localhost:4200`.

### Production Build

Build for production:

```bash
npm run build
```

or

```bash
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## Key Services

### AuthService

Handles user authentication, login, registration, and token management.

**Methods:**

- `login(request: LoginRequest): Observable<ApiResponse<LoginResponse>>`
- `register(request: RegisterRequest): Observable<ApiResponse<LoginResponse>>`
- `logout(): Observable<ApiResponse<null>>`
- `setToken(token: string): void`
- `getToken(): string | null`
- `isLoggedIn(): boolean`
- `setCurrentUser(user: User): void`
- `getCurrentUser(): User | null`

### ApiService

Handles all API calls to the backend.

**Categories:**

- **Products**: getAllProducts, getProductsByUser, addProduct, updateProduct, deleteProduct
- **Cart**: addToCart, viewCart, removeFromCart
- **Orders**: placeOrder, getOrderHistory, addAddressToOrder, setPaymentMethod, getAddresses
- **Seller**: getSellerOrders
- **Buyer**: getBuyerProfile

## Authentication Flow

1. User registers with email and password (chooses CUSTOMER or SELLER role)
2. User logs in with email and password
3. Backend returns JWT token and user information
4. Token is stored in localStorage
5. AuthInterceptor automatically adds token to all API requests
6. If token expires (401 response), ErrorInterceptor clears auth and redirects to login

## API Configuration

The application connects to the RevShop backend API. Make sure the backend is running on:

```
http://localhost:8080/api
```

You can modify this in the environment files.

## Technologies Used

- **Angular**: 18.0.0+
- **TypeScript**: 5.2.0+
- **RxJS**: 7.8.0+
- **Bootstrap**: 5.3.0
- **ng-bootstrap**: 15.0.0+
- **ngx-toastr**: 17.0.0+ (for notifications)
- **jwt-decode**: 4.0.0+ (for JWT parsing)
- **date-fns**: 3.0.0+ (for date utilities)

## Development Guidelines

### Adding a New Feature

1. Create a new module in `src/app/features/`
2. Create components within the module
3. Define routes in the module's routing file
4. Import the module in `app.routes.ts`

### Creating a New Service

1. Create the service in `src/app/core/services/`
2. Add `@Injectable({ providedIn: 'root' })` decorator
3. Import and inject in components as needed

### Using the Auth Service

```typescript
import { AuthService } from '../../../core/services/auth.service';

constructor(private authService: AuthService) {}

// Check if user is logged in
if (this.authService.isLoggedIn()) {
  // User is authenticated
}

// Get current user
const user = this.authService.getCurrentUser();

// Subscribe to user changes
this.authService.currentUser$.subscribe(user => {
  console.log('User changed:', user);
});
```

## Environment Configuration

### Development (environment.ts)

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:8080/api",
};
```

### Production (environment.prod.ts)

```typescript
export const environment = {
  production: true,
  apiUrl: "http://your-production-api:8080/api",
};
```

## Routing

Main routes are defined in `app.routes.ts`:

- `/auth/login` - Login page
- `/auth/register` - Registration page
- `/customer/*` - Customer features
- `/seller/*` - Seller features
- `/products` - Product browsing

## Error Handling

The application includes:

- **AuthInterceptor**: Automatically adds JWT token to requests
- **ErrorInterceptor**: Handles 401 errors and redirects to login

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow Angular style guidelines
2. Use TypeScript strict mode
3. Keep components small and focused
4. Use standalone components where applicable
5. Maintain consistent folder structure

## License

This project is part of the RevShop e-commerce platform.

## Support

For issues or questions, please contact the development team.

---

**Happy Coding! 🚀**
