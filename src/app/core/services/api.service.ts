import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PlaceOrderRequest } from '../models/place-order-request.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // PRODUCTS
  getAllProducts(): Observable<ApiResponse<any[]>> {
    console.log('[API SERVICE] ▶ getAllProducts() - Making HTTP request');
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/product/all`);
  }

  getProductsByUser(userId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/product/all/${userId}`);
  }

  addProduct(product: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/product/add-product`, product);
  }

  updateProduct(id: number, product: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/product/update/${id}`, product);
  }

  deleteProduct(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/product/delete/${id}`);
  }

  // CART
  addToCart(userId: number, productId: number, qty: number): Observable<ApiResponse<any>> {
    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('productId', productId.toString())
      .set('qty', qty.toString());
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/cart/add`, {}, { params });
  }

  viewCart(userId: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/cart/${userId}`);
  }

  removeFromCart(userId: number, productId: number): Observable<ApiResponse<any>> {
    const params = new HttpParams()
      .set('userId', userId.toString())
      .set('productId', productId.toString());
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/cart/remove`, { params });
  }

  // ORDERS
  placeOrder(request: PlaceOrderRequest): Observable<ApiResponse<any>> {
    console.log('[API SERVICE] ▶ placeOrder() - Making HTTP request with order details:', request);
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/order/place`, request);
  }

  getOrderHistory(userId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/order/history/${userId}`);
  }

  getOrderDetails(userId: number, orderId: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/order/${userId}/orders/${orderId}`);
  }

  addAddressToOrder(orderId: number, address: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/order/${orderId}/address`, address);
  }

  setPaymentMethod(orderId: number, paymentMethod: string): Observable<ApiResponse<any>> {
    const params = new HttpParams().set('paymentMethod', paymentMethod);
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/order/${orderId}/payment`, {}, { params });
  }

  getAddresses(userId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/order/addresses/${userId}`);
  }

  addAddress(userId: number, address: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/buyer/addresses/${userId}`, address);
  }

  // SELLER
  getSellerOrders(sellerId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/seller/orders/${sellerId}`);
  }

  // BUYER
  getBuyerProfile(userId: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/buyer/profile/${userId}`);
  }

  updateBuyerProfile(userId: number, profileData: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/buyer/profile/${userId}`, profileData);
  }
}
