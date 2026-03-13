import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

export interface SellerOrderItem {
  orderId: number;
  qtyOrdered: number;
  customerEmail: string;
  orderDate: string;
  customerName: string;
}

export interface ProductSales {
  productId: number;
  productName: string;
  price: number;
  currentStock: number;
  totalQuantityOrdered: number;
  totalOrders: number;
  orders: SellerOrderItem[];
}

export interface SellerOrder {
  orderId: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  status: string;
  buyerName: string;
  buyerEmail: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class SellerService {
  private sellerOrders$ = new BehaviorSubject<ProductSales[]>([]);
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(private api: ApiService, private authService: AuthService) {}

  getSellerOrders(): Observable<ProductSales[]> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[SELLER SERVICE] No user found');
      return new Observable();
    }

    console.log('[SELLER SERVICE] Fetching seller orders for sellerId:', user.userId);
    this.loading$.next(true);
    return this.api.getSellerOrders(user.userId).pipe(
      tap(response => {
        console.log('[SELLER SERVICE] Seller orders received:', response.data);
        if (response.success && response.data) {
          this.sellerOrders$.next(response.data);
        }
        this.loading$.next(false);
      }),
      map(response => response.data || [])
    );
  }

  getSellerOrders$ = (): Observable<ProductSales[]> => this.sellerOrders$.asObservable();
  getLoading$ = (): Observable<boolean> => this.loading$.asObservable();
}
