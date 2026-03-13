import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css'],
  standalone: false
})
export class ProductFormComponent implements OnInit {
  productForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  isEditMode = false;
  productId: number | null = null;
  pageTitle = 'Add New Product';
  submitButtonText = 'Add Product';

  constructor(
    private formBuilder: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    console.log('[PRODUCT-FORM COMPONENT] Component initialized');
    
    // Initialize form first
    this.initializeForm();
    
    // Check if this is edit mode
    this.activatedRoute.params.subscribe(params => {
      console.log('[PRODUCT-FORM] Route params:', params);
      if (params['id']) {
        this.isEditMode = true;
        this.productId = parseInt(params['id'], 10);
        this.pageTitle = 'Edit Product';
        this.submitButtonText = 'Update Product';
        console.log('[PRODUCT-FORM] Edit mode activated for productId:', this.productId);
        this.loadProductData();
      } else {
        this.isEditMode = false;
        this.pageTitle = 'Add New Product';
        this.submitButtonText = 'Add Product';
        console.log('[PRODUCT-FORM] Add mode activated');
      }
    });
  }

  initializeForm(): void {
    this.productForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(0)]],
      stock: ['', [Validators.required, Validators.min(0)]]
    });
  }

  loadProductData(): void {
    if (!this.productId) {
      console.error('[PRODUCT-FORM] No productId provided');
      this.errorMessage = 'Invalid product ID';
      return;
    }
    
    console.log('[PRODUCT-FORM] Loading product data for id:', this.productId);
    
    // Get the product from the service
    this.productService.getSellerProducts().subscribe({
      next: (products: Product[]) => {
        console.log('[PRODUCT-FORM] All seller products:', products);
        const product = products.find(p => p.productId === this.productId);
        
        if (product) {
          console.log('[PRODUCT-FORM] Product data found:', product);
          // Pre-populate form with product data
          this.productForm.patchValue({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock
          });
          console.log('[PRODUCT-FORM] Form populated successfully');
        } else {
          console.error('[PRODUCT-FORM] Product not found in list. ProductId:', this.productId, 'Available products:', products.map(p => p.productId));
          this.errorMessage = 'Product not found. Please go back and try again.';
        }
      },
      error: (error) => {
        console.error('[PRODUCT-FORM] Error loading product:', error);
        this.errorMessage = error.error?.message || 'Failed to load product data. Please try again.';
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      console.log('[PRODUCT-FORM] Form invalid');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    const formData = this.productForm.value;

    // Send stock field to backend
    const requestData = {
      name: formData.name,
      description: formData.description,
      price: formData.price,
      stock: formData.stock
    };

    console.log('[PRODUCT-FORM] Request data to send:', requestData);

    if (this.isEditMode && this.productId) {
      // Update existing product
      console.log('[PRODUCT-FORM] Updating product:', this.productId, requestData);
      this.productService.updateProduct(this.productId, requestData).subscribe({
        next: (response) => {
          console.log('[PRODUCT-FORM] Product updated successfully:', response);
          alert('Product updated successfully!');
          this.router.navigate(['/seller', 'my-products']);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('[PRODUCT-FORM] Error updating product:', error);
          this.errorMessage = error.error?.message || 'Failed to update product. Please try again.';
          this.isLoading = false;
        }
      });
    } else {
      // Add new product
      console.log('[PRODUCT-FORM] Adding new product:', requestData);
      this.productService.addProduct(requestData).subscribe({
        next: (response) => {
          console.log('[PRODUCT-FORM] Product added successfully:', response);
          alert('Product added successfully!');
          this.router.navigate(['/seller', 'my-products']);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('[PRODUCT-FORM] Error adding product:', error);
          this.errorMessage = error.error?.message || 'Failed to add product. Please try again.';
          this.isLoading = false;
        }
      });
    }
  }

  resetForm(): void {
    if (this.isEditMode) {
      // Reload product data in edit mode
      this.loadProductData();
    } else {
      // Clear form in add mode
      this.productForm.reset();
    }
    this.errorMessage = '';
  }

  goBack(): void {
    this.router.navigate(['/seller', 'my-products']);
  }
}
