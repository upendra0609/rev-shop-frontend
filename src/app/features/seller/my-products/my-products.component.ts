import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-my-products',
  templateUrl: './my-products.component.html',
  styleUrls: ['./my-products.component.css'],
  standalone: false
})
export class MyProductsComponent implements OnInit {
  products$: Observable<Product[]>;
  loading$: Observable<boolean>;

  constructor(private productService: ProductService, private router: Router) {
    this.products$ = this.productService.getSellerProducts$();
    this.loading$ = this.productService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[MY-PRODUCTS COMPONENT] Component initialized - fetching seller products');
    this.productService.getSellerProducts().subscribe({
      next: (products) => {
        console.log('[MY-PRODUCTS COMPONENT] Seller products loaded successfully:', products);
        products.forEach((p, idx) => {
          console.log(`[MY-PRODUCTS COMPONENT] Product[${idx}]: ID=${p.productId}, Name=${p.name}`);
        });
      },
      error: (error) => {
        console.error('[MY-PRODUCTS COMPONENT] Error loading seller products:', error);
      }
    });
  }

  editProduct(productId: number): void {
    console.log('[MY-PRODUCTS COMPONENT] Edit product clicked with productId:', productId, 'Type:', typeof productId);
    if (!productId || productId <= 0) {
      console.error('[MY-PRODUCTS COMPONENT] Invalid productId:', productId);
      alert('Invalid product ID');
      return;
    }
    console.log('[MY-PRODUCTS COMPONENT] Navigating to edit-product with id:', productId);
    this.router.navigate(['/seller', 'edit-product', productId]).then(
      (success) => {
        console.log('[MY-PRODUCTS COMPONENT] Navigation success:', success);
      },
      (error) => {
        console.error('[MY-PRODUCTS COMPONENT] Navigation error:', error);
      }
    );
  }
}
