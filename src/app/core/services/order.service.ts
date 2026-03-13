import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { PlaceOrderRequest } from '../models/place-order-request.model';

export interface Order {
  orderId: number;
  userId: number;
  totalPrice?: number;
  totalCost?: number;
  status: string;
  createdAt: string;
  updatedAt?: string;
  items?: any[];
  paymentMethod?: string;
  address?: string;
  userName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders$ = new BehaviorSubject<Order[]>([]);
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(private api: ApiService, private authService: AuthService) {}

  getOrderHistory(): Observable<Order[]> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      console.error('[ORDER SERVICE] No user found');
      return new Observable();
    }

    console.log('[ORDER SERVICE] Fetching order history for userId:', user.userId);
    this.loading$.next(true);
    return this.api.getOrderHistory(user.userId).pipe(
      tap(response => {
        console.log('[ORDER SERVICE] Order history received:', response.data);
        if (response.success && response.data) {
          this.orders$.next(response.data);
        }
        this.loading$.next(false);
      }),
      map(response => response.data || [])
    );
  }

  placeOrder(request: PlaceOrderRequest): Observable<any> {
    console.log('[ORDER SERVICE] Placing order with request:', request);
    this.loading$.next(true);
    return this.api.placeOrder(request).pipe(
      tap(response => {
        console.log('[ORDER SERVICE] Order placed successfully:', response.data);
        if (response.success) {
          this.getOrderHistory().subscribe();
        }
        this.loading$.next(false);
      })
    );
  }

  getOrderDetails(userId: number, orderId: number): Observable<any> {
    console.log('[ORDER SERVICE] Fetching order details for userId:', userId, 'orderId:', orderId);
    this.loading$.next(true);
    return this.api.getOrderDetails(userId, orderId).pipe(
      tap(response => {
        console.log('[ORDER SERVICE] Order details received:', response.data);
        this.loading$.next(false);
      }),
      map(response => response.data)
    );
  }

  getOrders$ = (): Observable<Order[]> => this.orders$.asObservable();
  getLoading$ = (): Observable<boolean> => this.loading$.asObservable();
}
