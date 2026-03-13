import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SellerService, ProductSales } from '../../../core/services/seller.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css'],
  standalone: false
})
export class OrdersComponent implements OnInit {
  orders$: Observable<ProductSales[]>;
  loading$: Observable<boolean>;
  showDetails = false;
  selectedProduct: ProductSales | null = null;

  constructor(private sellerService: SellerService) {
    this.orders$ = this.sellerService.getSellerOrders$();
    this.loading$ = this.sellerService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[SELLER ORDERS COMPONENT] Initializing - fetching orders');
    this.sellerService.getSellerOrders().subscribe({
      next: orders => {
        console.log('[SELLER ORDERS COMPONENT] Orders loaded:', orders);
      },
      error: error => {
        console.error('[SELLER ORDERS COMPONENT] Error loading orders:', error);
      }
    });
  }

  viewDetails(product: ProductSales): void {
    console.log('[SELLER ORDERS COMPONENT] View details for product:', product.productId);
    this.selectedProduct = product;
    this.showDetails = true;
  }

  closeDetails(): void {
    console.log('[SELLER ORDERS COMPONENT] Closing product details');
    this.showDetails = false;
    this.selectedProduct = null;
  }
}
