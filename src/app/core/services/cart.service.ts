import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, finalize } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems$ = new BehaviorSubject<CartItem[]>([]);
  private cartTotal$ = new BehaviorSubject<number>(0);
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(private api: ApiService, private authService: AuthService) {}

  getCart(): Observable<any> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[CART SERVICE] No user found');
      return new Observable();
    }

    console.log('[CART SERVICE] Fetching cart for userId:', user.userId);
    this.loading$.next(true);
    return this.api.viewCart(user.userId).pipe(
      tap(response => {
        console.log('[CART SERVICE] Cart data received:', response.data);
        if (response.success && response.data) {
          // flatten item structure coming from backend
          const items = (response.data.items || []).map((it: any) => {
            // item may contain nested product object
            const prod = it.product || {};
            const pid = prod.productId ?? prod.id ?? it.productId ?? it.id ?? it.product_id;
            const name = prod.name ?? it.name ?? 'Unknown';
            const price = prod.price ?? it.price ?? 0;
            const qty = it.quantity ?? prod.quantity ?? 1;
            const total = price * qty; // always calculate from price and qty to avoid backend mismatch
            return { productId: pid, name, price, quantity: qty, total };
          });
          console.log('[CART SERVICE] Normalized cart items:', items);
          this.cartItems$.next(items);
          // compute total ourselves from normalized items regardless of response
          const computed = items.reduce((s: number, it: any) => s + (it.price * it.quantity), 0);
          console.log('[CART SERVICE] Computed cart total from price*qty:', computed);
          this.cartTotal$.next(computed);
        }
      }),
      // ensure loading flag is reset regardless of outcome
      finalize(() => this.loading$.next(false))
    );
  }

  addToCart(productId: number, quantity: number): Observable<any> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[CART SERVICE] No user found for add to cart');
      return new Observable();
    }

    console.log('[CART SERVICE] Adding to cart - ProductID:', productId, 'Qty:', quantity);
    this.loading$.next(true);
    return this.api.addToCart(user.userId, productId, quantity).pipe(
      tap(response => {
        console.log('[CART SERVICE] Item added to cart successfully');
        if (response.success) {
          this.getCart().subscribe();
        }
        this.loading$.next(false);
      })
    );
  }

  removeFromCart(productId: number): Observable<any> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[CART SERVICE] No user found for remove from cart');
      return new Observable();
    }

    console.log('[CART SERVICE] Removing from cart - ProductID:', productId);
    if (productId == null) {
      console.error('[CART SERVICE] removeFromCart called with invalid id');
      productId = 0;
    }
    this.loading$.next(true);
    return this.api.removeFromCart(user.userId, productId).pipe(
      tap(response => {
        console.log('[CART SERVICE] Item removed from cart successfully');
        if (response.success) {
          this.getCart().subscribe();
        }
      }),
      finalize(() => this.loading$.next(false))
    );
  }

  clearCart(): Observable<any> {
    console.log('[CART SERVICE] Clearing cart - refreshing from backend');
    this.loading$.next(true);
    this.cartItems$.next([]);
    this.cartTotal$.next(0);
    return this.getCart().pipe(
      finalize(() => this.loading$.next(false))
    );
  }

  getCartItems$ = (): Observable<CartItem[]> => this.cartItems$.asObservable();
  getCartTotal$ = (): Observable<number> => this.cartTotal$.asObservable();
  getLoading$ = (): Observable<boolean> => this.loading$.asObservable();
}
