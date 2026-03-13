import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SellerRoutingModule } from './seller-routing.module';
import { SellerLayoutComponent } from './seller-layout/seller-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MyProductsComponent } from './my-products/my-products.component';
import { ProductFormComponent } from './product-form/product-form.component';
import { OrdersComponent } from './orders/orders.component';

@NgModule({
  declarations: [
    DashboardComponent,
    MyProductsComponent,
    ProductFormComponent,
    OrdersComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    SellerRoutingModule,
    SellerLayoutComponent
  ]
})
export class SellerModule { }
