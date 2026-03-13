import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-products-layout',
  templateUrl: './products-layout.component.html',
  styleUrls: ['./products-layout.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class ProductsLayoutComponent implements OnInit {
  ngOnInit(): void {
    console.log('[PRODUCTS LAYOUT] Component initialized');
  }
}
