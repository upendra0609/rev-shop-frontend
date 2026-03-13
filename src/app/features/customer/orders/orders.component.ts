import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, Order } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css'],
  standalone: false
})
export class OrdersComponent implements OnInit {
  orders$: Observable<Order[]>;
  loading$: Observable<boolean>;
  
  showDetails = false;
  selectedOrder: Order | null = null;
  errorMessage: string | null = null;

  constructor(private orderService: OrderService, private authService: AuthService) {
    this.orders$ = this.orderService.getOrders$();
    this.loading$ = this.orderService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[ORDERS COMPONENT] Component initialized - fetching order history');
    this.orderService.getOrderHistory().subscribe({
      next: (orders) => {
        console.log('[ORDERS COMPONENT] Orders loaded successfully:', orders);
      },
      error: (error) => {
        console.error('[ORDERS COMPONENT] Error loading orders:', error);
        this.errorMessage = 'Failed to load orders';
      }
    });
  }

  getStatusBadge(status: string): string {
    switch(status) {
      case 'COMPLETED': return 'success';
      case 'PLACED': return 'info';
      case 'PENDING': return 'warning';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  }

  getTotalCost(order: Order): number {
    return order.totalCost || order.totalPrice || 0;
  }

  viewDetails(orderId: number): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.errorMessage = 'You must be logged in to view order details';
      console.error('[ORDERS COMPONENT] No user found for view details');
      return;
    }

    console.log('[ORDERS COMPONENT] Viewing details for order:', orderId, 'userId:', user.userId);
    this.errorMessage = null;
    this.orderService.getOrderDetails(user.userId, orderId).subscribe({
      next: (orderDetails) => {
        console.log('[ORDERS COMPONENT] Order details received:', orderDetails);
        if (orderDetails?.items && orderDetails.items.length > 0) {
          console.log('[ORDERS COMPONENT] First item structure:', orderDetails.items[0]);
          console.log('[ORDERS COMPONENT] All items:', orderDetails.items);
        }
        this.selectedOrder = orderDetails;
        this.showDetails = true;
      },
      error: (error) => {
        console.error('[ORDERS COMPONENT] Error loading order details:', error);
        this.errorMessage = error?.error?.message || 'Failed to load order details';
      }
    });
  }

  closeDetails(): void {
    console.log('[ORDERS COMPONENT] Closing order details');
    this.showDetails = false;
    this.selectedOrder = null;
    this.errorMessage = null;
  }

  getProductName(item: any): string {
    // Handle various possible response formats
    if (item?.product?.name) return item.product.name;
    if (item?.productName) return item.productName;
    if (item?.name) return item.name;
    if (item?.product?.productName) return item.product.productName;
    return 'Unknown Product';
  }

  getProductPrice(item: any): number {
    // Handle various possible response formats
    if (item?.product?.price) return item.product.price;
    if (item?.productPrice) return item.productPrice;
    if (item?.price) return item.price;
    return 0;
  }

  getItemQuantity(item: any): number {
    return item?.quantity || 0;
  }

  getItemTotal(item: any): number {
    const price = this.getProductPrice(item);
    const quantity = this.getItemQuantity(item);
    return price * quantity;
  }
}
