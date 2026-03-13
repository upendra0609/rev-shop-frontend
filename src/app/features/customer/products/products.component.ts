import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css'],
  standalone: false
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
      next: (products) => {
        console.log('[PRODUCTS COMPONENT] Products loaded successfully:', products);
        products.forEach(p => {
          const id = this.resolveId(p);
          this.selectedQuantities[id] = 1;
        });
      },
      error: (error) => {
        console.error('[PRODUCTS COMPONENT] Error loading products:', error);
      }
    });
  }

  // exposed so template bindings can call it
  resolveId(product: Product): number {
    // support both productId and id
    return (product as any).productId ?? (product as any).id ?? 0;
  }

  addToCart(product: Product): void {
    const id = this.resolveId(product);
    const quantity = this.selectedQuantities[id] || 1;
    console.log('[PRODUCTS COMPONENT] Adding to cart - Product object:', product);
    console.log('[PRODUCTS COMPONENT] ID:', id, 'Qty:', quantity);
    
    this.cartService.addToCart(id, quantity).subscribe({
      next: () => {
        console.log('[PRODUCTS COMPONENT] Item added to cart successfully');
        alert(`${product.name} added to cart!`);
        this.selectedQuantities[id] = 1;
      },
      error: (error) => {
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
