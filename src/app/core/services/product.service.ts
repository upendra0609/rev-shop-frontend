import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

export interface Product {
  productId: number;
  name: string;
  description: string;
  price: number;
  stock: number; // Available stock/quantity from API
  userId: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products$ = new BehaviorSubject<Product[]>([]);
  private sellerProducts$ = new BehaviorSubject<Product[]>([]);
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(private api: ApiService, private authService: AuthService) {}

  getAllProducts(): Observable<Product[]> {
    console.log('[PRODUCT SERVICE] ▶ getAllProducts() called');
    console.log('[PRODUCT SERVICE] ▶ Checking auth status...');
    const user = this.authService.getCurrentUser();
    const token = this.authService.getToken();
    console.log('[PRODUCT SERVICE] ▶ User:', user ? user.email + ' (' + user.role + ')' : 'null');
    console.log('[PRODUCT SERVICE] ▶ Token available:', !!token);
    
    this.loading$.next(true);
    return this.api.getAllProducts().pipe(
      tap(response => {
        console.log('[PRODUCT SERVICE] ✓ Products received:', response.data);
        if (response.success && response.data) {
          // normalize ids in case backend returns `id` or `product_id`
          const normalized = response.data.map((p: any) => ({
            ...p,
            productId: p.productId ?? p.id ?? p.product_id
          }));
          this.products$.next(normalized);
        }
        this.loading$.next(false);
      }),
      map(response => {
        const arr = response.data || [];
        return arr.map((p: any) => ({
          ...p,
          productId: p.productId ?? p.id ?? p.product_id
        }));
      })
    );
  }

  getSellerProducts(): Observable<Product[]> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[PRODUCT SERVICE] No user found for seller products');
      return new Observable();
    }

    console.log('[PRODUCT SERVICE] Fetching seller products for userId:', user.userId);
    this.loading$.next(true);
    return this.api.getProductsByUser(user.userId).pipe(
      tap(response => {
        console.log('[PRODUCT SERVICE] Seller products received:', response.data);
        if (response.success && response.data) {
          // Normalize ids in case backend returns `id` or `product_id` instead of `productId`
          const normalized = response.data.map((p: any) => ({
            ...p,
            productId: p.productId ?? p.id ?? p.product_id
          }));
          console.log('[PRODUCT SERVICE] Normalized seller products:', normalized);
          this.sellerProducts$.next(normalized);
        }
        this.loading$.next(false);
      }),
      map(response => {
        const arr = response.data || [];
        return arr.map((p: any) => ({
          ...p,
          productId: p.productId ?? p.id ?? p.product_id
        }));
      })
    );
  }

  addProduct(product: any): Observable<any> {
    // attach seller/user id if available
    const user = this.authService.getCurrentUser();
    if (user) {
      product.userId = user.userId;
    }
    console.log('[PRODUCT SERVICE] Adding new product:', product);
    this.loading$.next(true);
    return this.api.addProduct(product).pipe(
      tap(response => {
        console.log('[PRODUCT SERVICE] Product added successfully:', response.data);
        if (response.success) {
          // Refresh seller products
          this.getSellerProducts().subscribe();
        }
        this.loading$.next(false);
      })
    );
  }

  updateProduct(productId: number, product: any): Observable<any> {
    console.log('[PRODUCT SERVICE] Updating product:', productId, product);
    this.loading$.next(true);
    return this.api.updateProduct(productId, product).pipe(
      tap(response => {
        console.log('[PRODUCT SERVICE] Product updated successfully:', response.data);
        if (response.success) {
          this.getSellerProducts().subscribe();
        }
        this.loading$.next(false);
      })
    );
  }

  deleteProduct(productId: number): Observable<any> {
    console.log('[PRODUCT SERVICE] Deleting product:', productId);
    this.loading$.next(true);
    return this.api.deleteProduct(productId).pipe(
      tap(response => {
        console.log('[PRODUCT SERVICE] Product deleted successfully');
        if (response.success) {
          this.getSellerProducts().subscribe();
        }
        this.loading$.next(false);
      })
    );
  }

  getProducts$ = (): Observable<Product[]> => this.products$.asObservable();
  getSellerProducts$ = (): Observable<Product[]> => this.sellerProducts$.asObservable();
  getLoading$ = (): Observable<boolean> => this.loading$.asObservable();
}
