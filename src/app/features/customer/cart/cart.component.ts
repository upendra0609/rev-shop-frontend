import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { PlaceOrderRequest, OrderItemRequest } from '../../../core/models/place-order-request.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
  standalone: false
})
export class CartComponent implements OnInit {
  items$: Observable<CartItem[]>;
  total$: Observable<number>;
  loading$: Observable<boolean>;
  errorMessage: string | null = null;
  
  // New properties for order placement
  addresses: any[] = [];
  selectedAddressId: number | null = null;
  selectedPaymentMethod: string | null = null;
  paymentMethods = ['CASH', 'CARD', 'UPI'];
  loadingAddresses = false;
  
  // Properties for adding new address
  showAddAddressForm = false;
  savingAddress = false;
  newAddress = {
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    phoneNumber: '',
    addressType: 'HOME'
  };

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private apiService: ApiService
  ) {
    this.items$ = this.cartService.getCartItems$();
    this.total$ = this.cartService.getCartTotal$();
    this.loading$ = this.cartService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[CART COMPONENT] Component initialized - fetching cart and addresses');
    this.cartService.getCart().subscribe({
      next: (cart) => {
        console.log('[CART COMPONENT] Cart loaded successfully:', cart);
        if (cart && cart.items) {
          cart.items.forEach((it: any, idx: number) => {
            console.log(`[CART COMPONENT] raw item[${idx}]:`, it);
          });
        }
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('[CART COMPONENT] Error loading cart:', error);
        this.errorMessage = error?.error?.message || 'Failed to load cart';
      }
    });

    // Load user addresses
    this.loadAddresses();
  }

  loadAddresses(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[CART COMPONENT] No user found');
      return;
    }

    this.loadingAddresses = true;
    console.log('[CART COMPONENT] Loading addresses for userId:', user.userId);
    this.apiService.getAddresses(user.userId).subscribe({
      next: (response) => {
        console.log('[CART COMPONENT] Addresses loaded:', response.data);
        if (response.success && response.data) {
          this.addresses = response.data;
          // Don't auto-select, let user choose
        }
        this.loadingAddresses = false;
      },
      error: (error) => {
        console.error('[CART COMPONENT] Error loading addresses:', error);
        this.errorMessage = error?.error?.message || 'Failed to load addresses';
        this.loadingAddresses = false;
      }
    });
  }

  removeFromCart(productId: number): void {
    console.log('[CART COMPONENT] Removing item from cart - ProductID:', productId);
    if (productId == null) {
      console.error('[CART COMPONENT] removeFromCart called with invalid id');
      this.errorMessage = 'Unable to remove item: invalid product ID';
      return;
    }
    this.cartService.removeFromCart(productId).subscribe({
      next: () => {
        console.log('[CART COMPONENT] Item removed from cart');
        alert('Item removed from cart');
      },
      error: (error) => {
        console.error('[CART COMPONENT] Error removing item:', error);
        this.errorMessage = error?.error?.message || 'Failed to remove item. Please try again.';
        alert(this.errorMessage);
      }
    });
  }

  checkout(): void {
    console.log('[CART COMPONENT] Proceeding to checkout');

    // Validate required fields
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.errorMessage = 'You must be logged in to place an order';
      console.error('[CART COMPONENT] No user found for checkout');
      return;
    }

    if (!this.selectedAddressId) {
      this.errorMessage = 'Please select a delivery address';
      console.error('[CART COMPONENT] No address selected');
      return;
    }

    if (!this.selectedPaymentMethod) {
      this.errorMessage = 'Please select a payment method';
      console.error('[CART COMPONENT] No payment method selected');
      return;
    }

    // Get current cart items and build PlaceOrderRequest
    this.items$.subscribe(items => {
      if (!items || items.length === 0) {
        this.errorMessage = 'Cart is empty. Please add items before placing an order';
        console.error('[CART COMPONENT] Cart is empty');
        return;
      }

      // Build order items from cart items
      const orderItems: OrderItemRequest[] = items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      }));

      // Build PlaceOrderRequest
      const request: PlaceOrderRequest = {
        userId: user.userId,
        addressId: this.selectedAddressId!,
        paymentMethod: this.selectedPaymentMethod,
        items: orderItems
      };

      console.log('[CART COMPONENT] Placing order with request:', request);

      // Call order service
      this.orderService.placeOrder(request).subscribe({
        next: (response) => {
          console.log('[CART COMPONENT] Order placed successfully:', response.data);
          alert('Order placed successfully!');
          
          // Clear cart after successful order placement
          console.log('[CART COMPONENT] Clearing cart after successful order placement');
          this.cartService.clearCart().subscribe({
            next: () => {
              console.log('[CART COMPONENT] Cart cleared successfully');
              // Reset form fields
              this.selectedAddressId = null;
              this.selectedPaymentMethod = null;
              this.showAddAddressForm = false;
              this.resetAddressForm();
              this.errorMessage = null;
              // Optional: redirect to orders page
              console.log('[CART COMPONENT] Cart and form reset complete');
            },
            error: (err) => {
              console.error('[CART COMPONENT] Error clearing cart:', err);
              // Even if clearing fails, show success message as backend cleared it
              console.log('[CART COMPONENT] Backend cleared cart, but frontend refresh failed');
            }
          });
        },
        error: (err) => {
          console.error('[CART COMPONENT] Error placing order:', err);
          this.errorMessage = err?.error?.message || 'Failed to place order. Please try again.';
          alert(this.errorMessage);
        }
      });
    });
  }

  onAddressChange(): void {
    console.log('[CART COMPONENT] Address changed to:', this.selectedAddressId);
  }

  onPaymentMethodChange(): void {
    console.log('[CART COMPONENT] Payment method changed to:', this.selectedPaymentMethod);
  }

  toggleAddAddressForm(): void {
    this.showAddAddressForm = !this.showAddAddressForm;
    if (!this.showAddAddressForm) {
      this.resetAddressForm();
    }
  }

  resetAddressForm(): void {
    this.newAddress = {
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      phoneNumber: '',
      addressType: 'HOME'
    };
    this.errorMessage = null;
  }

  saveNewAddress(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.errorMessage = 'You must be logged in to add an address';
      return;
    }

    // Validate required fields
    if (!this.newAddress.line1 || !this.newAddress.line1.trim()) {
      this.errorMessage = 'Address line 1 is required';
      return;
    }

    if (!this.newAddress.city || !this.newAddress.city.trim()) {
      this.errorMessage = 'City is required';
      return;
    }

    if (!this.newAddress.state || !this.newAddress.state.trim()) {
      this.errorMessage = 'State is required';
      return;
    }

    if (!this.newAddress.postalCode || !this.newAddress.postalCode.trim()) {
      this.errorMessage = 'Postal code is required';
      return;
    }

    if (!this.newAddress.phoneNumber || !this.newAddress.phoneNumber.trim()) {
      this.errorMessage = 'Phone number is required';
      return;
    }

    console.log('[CART COMPONENT] Saving new address:', this.newAddress);
    this.savingAddress = true;
    this.errorMessage = null;

    this.apiService.addAddress(user.userId, this.newAddress).subscribe({
      next: (response) => {
        console.log('[CART COMPONENT] Address saved successfully:', response.data);
        if (response.success && response.data) {
          // Add the new address to the list
          this.addresses.push(response.data);
          // Select the newly added address
          this.selectedAddressId = response.data.id;
          // Reset form and close
          this.resetAddressForm();
          this.showAddAddressForm = false;
          this.errorMessage = null;
        }
        this.savingAddress = false;
      },
      error: (error) => {
        console.error('[CART COMPONENT] Error saving address:', error);
        this.errorMessage = error?.error?.message || 'Failed to save address. Please try again.';
        this.savingAddress = false;
      }
    });
  }
}
