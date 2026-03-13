import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-products',
  standalone: true,
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css'],
  imports: [
    CommonModule,
    FormsModule
  ]
})
export class ProductsComponent implements OnInit {
  products$: Observable<Product[]>;
  loading$: Observable<boolean>;
  selectedQuantities: { [key: number]: number } = {};

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {
    this.products$ = this.productService.getProducts$();
    this.loading$ = this.productService.getLoading$();
  }

  ngOnInit(): void {
    console.log('[PRODUCTS COMPONENT] Component initialized - fetching products');
    this.productService.getAllProducts().subscribe({
      next: (products: Product[]) => {
        console.log('[PRODUCTS COMPONENT] Products loaded successfully:', products);
        products.forEach(p => {
          this.selectedQuantities[p.productId] = 1;
        });
      },
      error: (error: any) => {
        console.error('[PRODUCTS COMPONENT] Error loading products:', error);
      }
    });
  }

  addToCart(product: Product): void {
    const quantity = this.selectedQuantities[product.productId] || 1;
    console.log('[PRODUCTS COMPONENT] Adding to cart - Product:', product.name, 'Qty:', quantity);
    
    this.cartService.addToCart(product.productId, quantity).subscribe({
      next: () => {
        console.log('[PRODUCTS COMPONENT] Item added to cart successfully');
        alert(`${product.name} added to cart!`);
        this.selectedQuantities[product.productId] = 1;
      },
      error: (error: any) => {
        console.error('[PRODUCTS COMPONENT] Error adding to cart:', error);
        alert('Failed to add item to cart. Please try again.');
      }
    });
  }

  getQuantity(productId: number): number {
    return this.selectedQuantities[productId] || 1;
  }

  setQuantity(productId: number, qty: number): void {
    if (qty > 0) {
      this.selectedQuantities[productId] = qty;
    }
  }
}
